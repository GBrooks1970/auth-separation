using System.Reflection;
using AuthSeparation.Testing;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;

namespace AuthSeparation.UserInfo.Tests;

/// <summary>
/// `AUTH-022` criterion 2: the generated DTOs match `components.schemas` exactly.
///
/// The smallest of the three contracts -- nine schemas -- and the last one needed
/// to close the slice, verified down to nested inline types, optional value-type
/// nullability, and Newtonsoft.Json round-trip behaviour.
/// </summary>
public sealed class DtoFidelityTests
{
    private static readonly Contract Spec = new("specs/auth-separation_userinfo-api_v1.yaml");
    private static readonly Assembly Stub = typeof(Generated.UserInfoController).Assembly;
    private const string Namespace = "AuthSeparation.UserInfo.Generated";

    public static TheoryData<string> SchemaNames()
    {
        var data = new TheoryData<string>();
        foreach (var (name, _) in Spec.Schemas())
        {
            data.Add(name);
        }

        return data;
    }

    [Theory]
    [MemberData(nameof(SchemaNames))]
    public void Each_schema_generates_a_type_whose_properties_match_it(string name)
    {
        var schema = Spec.Schemas().Single(s => s.Name == name).Schema;
        var expected = Contract.OwnProperties(schema);
        var type = Stub.GetType($"{Namespace}.{name}");

        if (expected.Count == 0)
        {
            // `UserId` (uuid) and `ConsentKey` (patterned string) are scalar aliases.
            // C# correctly inlines them to primitives, so the absence of a type is
            // the right outcome, not a gap.
            Assert.True(
                type is null,
                $"Schema '{name}' declares no properties, so it is a scalar alias and should inline to a primitive. " +
                $"A generated type named '{name}' means the generator started boxing aliases.");
            return;
        }

        Assert.True(type is not null, $"Schema '{name}' declares properties but no type was generated for it.");

        var actual = DeclaredJsonProperties(type!);

        Assert.Equal(expected.OrderBy(n => n, StringComparer.Ordinal).ToArray(), actual);
    }

    [Fact]
    public void Nested_inline_object_schemas_generate_types_with_matching_properties()
    {
        var inlineSchemas = Spec.Schemas()
            .SelectMany(s => Spec.InlineObjectSchemas(s.Name, s.Schema))
            .ToArray();

        // Preferences.notifications, Preferences.accessibility, ValidationError.violations.
        Assert.Equal(3, inlineSchemas.Length);

        foreach (var inline in inlineSchemas)
        {
            var type = Stub.GetType($"{Namespace}.{inline.ExpectedClrName}");
            Assert.True(
                type is not null,
                $"Inline schema '{inline.OwnerName}.{inline.PropertyName}' expected generated type '{inline.ExpectedClrName}'.");

            var expected = Contract.OwnProperties(inline.Schema)
                .OrderBy(n => n, StringComparer.Ordinal)
                .ToArray();
            var actual = DeclaredJsonProperties(type!);

            Assert.Equal(expected, actual);
        }
    }

    [Fact]
    public void Optional_value_type_properties_generate_as_nullable()
    {
        var checkedCount = 0;

        foreach (var (name, schema) in Spec.Schemas())
        {
            checkedCount += AssertOptionalValueTypesAreNullable(name, schema);

            foreach (var inline in Spec.InlineObjectSchemas(name, schema))
            {
                checkedCount += AssertOptionalValueTypesAreNullable(inline.ExpectedClrName, inline.Schema);
            }
        }

        // User Info has 9 optional value-type properties:
        // Profile.{created_at, updated_at}, ConsentGrant.withdrawn_at,
        // Notifications.{email, push, sms}, Accessibility.{high_contrast, reduced_motion, larger_text}.
        Assert.Equal(9, checkedCount);
    }

    [Fact]
    public void Optional_timestamps_and_preference_booleans_omit_sentinels_when_absent()
    {
        var profile = JsonConvert.DeserializeObject<Generated.Profile>(
            "{\"user_id\":\"11111111-1111-1111-1111-111111111111\",\"display_name\":\"Ada\"}");
        Assert.NotNull(profile);
        Assert.Null(profile!.Created_at);
        Assert.Null(profile.Updated_at);
        var profileJson = JObject.Parse(JsonConvert.SerializeObject(profile));
        Assert.False(profileJson.ContainsKey("created_at"), $"Expected omitted 'created_at', got: {profileJson}");
        Assert.False(profileJson.ContainsKey("updated_at"), $"Expected omitted 'updated_at', got: {profileJson}");

        var consent = JsonConvert.DeserializeObject<Generated.ConsentGrant>(
            "{\"key\":\"marketing_email\",\"version\":\"1.0\",\"granted_at\":\"2026-08-15T00:00:00Z\"}");
        Assert.NotNull(consent);
        Assert.Null(consent!.Withdrawn_at);
        var consentJson = JObject.Parse(JsonConvert.SerializeObject(consent));
        Assert.False(consentJson.ContainsKey("withdrawn_at"), $"Expected omitted 'withdrawn_at', got: {consentJson}");

        var prefs = JsonConvert.DeserializeObject<Generated.Preferences>(
            "{\"notifications\":{},\"accessibility\":{}}");
        Assert.NotNull(prefs);
        Assert.Null(prefs!.Notifications.Email);
        Assert.Null(prefs.Notifications.Push);
        Assert.Null(prefs.Notifications.Sms);
        Assert.Null(prefs.Accessibility.High_contrast);
        Assert.Null(prefs.Accessibility.Reduced_motion);
        Assert.Null(prefs.Accessibility.Larger_text);
        var prefsJson = JObject.Parse(JsonConvert.SerializeObject(prefs));
        Assert.Empty((JObject)prefsJson["notifications"]!);
        Assert.Empty((JObject)prefsJson["accessibility"]!);
    }

    [Fact]
    public void ValidationError_inherits_from_Error_rather_than_repeating_it()
    {
        // The one composition in this contract, as in AuthN's.
        var validationError = Stub.GetType($"{Namespace}.ValidationError");
        var error = Stub.GetType($"{Namespace}.Error");

        Assert.NotNull(validationError);
        Assert.NotNull(error);
        Assert.Equal(error, validationError!.BaseType);
    }

    [Fact]
    public void The_contract_declares_the_schemas_ADR_0006_measured()
    {
        // ADR-0006 records 9 named schemas for User Info. Two are scalar aliases.
        var schemas = Spec.Schemas().ToArray();
        var aliases = schemas.Count(s => Contract.OwnProperties(s.Schema).Count == 0);

        Assert.Equal(9, schemas.Length);
        Assert.Equal(2, aliases);
    }

    private static string[] DeclaredJsonProperties(Type type) =>
        type.GetProperties(BindingFlags.Public | BindingFlags.Instance | BindingFlags.DeclaredOnly)
            .Where(p => p.GetCustomAttribute<JsonExtensionDataAttribute>() is null)
            .Select(p => p.GetCustomAttribute<JsonPropertyAttribute>()?.PropertyName ?? p.Name)
            .OrderBy(n => n, StringComparer.Ordinal)
            .ToArray();

    private static int AssertOptionalValueTypesAreNullable(string clrTypeName, Dictionary<object, object> schema)
    {
        var optionalValueProps = Spec.PropertyDescriptors(schema)
            .Where(d => !d.IsRequired && d.IsValueType)
            .ToArray();

        if (optionalValueProps.Length == 0)
        {
            return 0;
        }

        var type = Stub.GetType($"{Namespace}.{clrTypeName}");
        Assert.NotNull(type);

        var propsByJsonName = type!
            .GetProperties(BindingFlags.Public | BindingFlags.Instance | BindingFlags.DeclaredOnly)
            .Where(p => p.GetCustomAttribute<JsonExtensionDataAttribute>() is null)
            .ToDictionary(p => p.GetCustomAttribute<JsonPropertyAttribute>()?.PropertyName ?? p.Name, StringComparer.Ordinal);

        foreach (var descriptor in optionalValueProps)
        {
            Assert.True(
                propsByJsonName.TryGetValue(descriptor.Name, out var prop),
                $"Expected property '{descriptor.Name}' on generated type '{clrTypeName}'.");
            Assert.True(
                Nullable.GetUnderlyingType(prop!.PropertyType) is not null,
                $"Optional value-type property '{clrTypeName}.{descriptor.Name}' generated as non-nullable '{prop.PropertyType.Name}' instead of Nullable<T>.");
        }

        return optionalValueProps.Length;
    }
}
