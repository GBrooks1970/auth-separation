using System.Reflection;
using AuthSeparation.Testing;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;

namespace AuthSeparation.AuthN.Tests;

/// <summary>
/// `AUTH-020` criterion 2: the generated DTOs match `components.schemas` exactly.
///
/// The spike established this once by hand (18/18 object schemas out of 21 named
/// schemas minus 3 scalar aliases, zero property mismatches). Encoding it as a
/// test -- including nested inline schemas, optional value-type nullability, and
/// Newtonsoft.Json round-trip behaviour -- makes it permanent and catches silent
/// generator regressions.
/// </summary>
public sealed class DtoFidelityTests
{
    private static readonly Contract Spec = new("specs/auth-separation_authn-api_v1.yaml");
    private static readonly Assembly Stub = typeof(Generated.AuthNController).Assembly;
    private const string Namespace = "AuthSeparation.AuthN.Generated";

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
            // A schema with no properties is a scalar alias -- `UserId` is a
            // `string`/`uuid`, not an object. C# correctly inlines these to
            // primitives, so the absence of a type is the right outcome, not a gap.
            Assert.True(
                type is null,
                $"Schema '{name}' declares no properties, so it is a scalar alias and should inline to a primitive. " +
                $"A generated type named '{name}' means the generator started boxing aliases.");
            return;
        }

        Assert.True(type is not null, $"Schema '{name}' declares properties but no type was generated for it.");

        // DeclaredOnly: an `allOf` with a `$ref` becomes inheritance, so the base
        // class owns the referenced properties and this type declares only its own.
        // The `[JsonExtensionData]` bucket is excluded: none of these schemas sets
        // `additionalProperties: false`, so NSwag emits a catch-all that carries no
        // contract property of its own.
        var actual = DeclaredJsonProperties(type!);

        Assert.Equal(expected.OrderBy(n => n, StringComparer.Ordinal).ToArray(), actual);
    }

    [Fact]
    public void Nested_inline_object_schemas_generate_types_with_matching_properties()
    {
        var inlineSchemas = Spec.Schemas()
            .SelectMany(s => Spec.InlineObjectSchemas(s.Name, s.Schema))
            .ToArray();

        Assert.Equal(2, inlineSchemas.Length);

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

        // AuthN has 4 optional value-type properties on IntrospectionResponse (sub, exp, iat, mfa).
        Assert.Equal(4, checkedCount);
    }

    [Fact]
    public void IntrospectionResponse_inactive_round_trip_omits_optional_value_fields()
    {
        var inactive = JsonConvert.DeserializeObject<Generated.IntrospectionResponse>("{\"active\":false}");

        Assert.NotNull(inactive);
        Assert.False(inactive!.Active);
        Assert.Null(inactive.Sub);
        Assert.Null(inactive.Exp);
        Assert.Null(inactive.Iat);
        Assert.Null(inactive.Mfa);

        var serialized = JObject.Parse(JsonConvert.SerializeObject(inactive));
        Assert.Equal(false, serialized["active"]?.Value<bool>());
        Assert.False(serialized.ContainsKey("sub"), $"Expected omitted 'sub', got: {serialized}");
        Assert.False(serialized.ContainsKey("exp"), $"Expected omitted 'exp', got: {serialized}");
        Assert.False(serialized.ContainsKey("iat"), $"Expected omitted 'iat', got: {serialized}");
        Assert.False(serialized.ContainsKey("mfa"), $"Expected omitted 'mfa', got: {serialized}");
    }

    [Fact]
    public void ValidationError_inherits_from_Error_rather_than_repeating_it()
    {
        // The one composition in this contract. If the generator flattened it, the
        // test above would still pass on ValidationError's own property while the
        // relationship the specification describes had been lost.
        var validationError = Stub.GetType($"{Namespace}.ValidationError");
        var error = Stub.GetType($"{Namespace}.Error");

        Assert.NotNull(validationError);
        Assert.NotNull(error);
        Assert.Equal(error, validationError!.BaseType);
    }

    [Fact]
    public void The_contract_declares_the_schemas_the_spike_measured()
    {
        // ADR-0006 records 21 named schemas for AuthN, of which three are scalar
        // aliases (leaving 18 object schemas). A contract that shrank would leave
        // every case above passing.
        var schemas = Spec.Schemas().ToArray();
        var aliases = schemas.Count(s => Contract.OwnProperties(s.Schema).Count == 0);

        Assert.Equal(21, schemas.Length);
        Assert.Equal(3, aliases);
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
