using System.Reflection;
using AuthSeparation.Testing;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;

namespace AuthSeparation.AuthZ.Tests;

/// <summary>
/// `AUTH-021` criterion 2: the generated DTOs match `components.schemas` exactly.
///
/// Same assertions as AuthN's, against a contract with different shapes: seventeen
/// schemas, two scalar aliases, two `allOf` compositions, and the inline
/// `PolicyDefinition.subjects` XOR union (`user_id` vs `role_key`).
/// </summary>
public sealed class DtoFidelityTests
{
    private static readonly Contract Spec = new("specs/auth-separation_authz-api_v1.yaml");
    private static readonly Assembly Stub = typeof(Generated.AuthZController).Assembly;
    private const string Namespace = "AuthSeparation.AuthZ.Generated";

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
            // `UserId` (uuid) and `PermissionKey` (patterned string) are scalar
            // aliases. C# correctly inlines them to primitives, so the absence of a
            // type is the right outcome, not a gap.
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

        Assert.Single(inlineSchemas);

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

        // AuthZ has 4 optional value-type properties: Role.updated_at,
        // RoleAssignmentRequest.expires_at, RoleAssignment.expires_at, and Subjects.user_id.
        Assert.Equal(4, checkedCount);
    }

    [Fact]
    public void PolicyDefinition_subjects_round_trips_both_role_key_and_user_id_branches()
    {
        const string payload =
            "{\"key\":\"p1\",\"effect\":\"allow\",\"actions\":[\"docs.read\"]," +
            "\"subjects\":[{\"role_key\":\"admin\"},{\"user_id\":\"11111111-1111-1111-1111-111111111111\"}]}";

        var policy = JsonConvert.DeserializeObject<Generated.PolicyDefinition>(payload);

        Assert.NotNull(policy);
        Assert.Equal(2, policy!.Subjects.Count);
        Assert.Equal("admin", policy.Subjects[0].Role_key);
        Assert.Null(policy.Subjects[0].User_id);
        Assert.Equal(Guid.Parse("11111111-1111-1111-1111-111111111111"), policy.Subjects[1].User_id);
        Assert.Null(policy.Subjects[1].Role_key);

        var serialized = JObject.Parse(JsonConvert.SerializeObject(policy));
        var subjects = (JArray)serialized["subjects"]!;

        Assert.Equal("admin", subjects[0]["role_key"]?.Value<string>());
        Assert.False(subjects[0].Value<JObject>()!.ContainsKey("user_id"), $"Expected omitted 'user_id' on role subject: {subjects[0]}");

        Assert.Equal("11111111-1111-1111-1111-111111111111", subjects[1]["user_id"]?.Value<string>());
        Assert.False(subjects[1].Value<JObject>()!.ContainsKey("role_key"), $"Expected omitted 'role_key' on user subject: {subjects[1]}");
    }

    [Fact]
    public void Optional_timestamps_on_Role_and_RoleAssignment_are_omitted_when_absent()
    {
        var role = JsonConvert.DeserializeObject<Generated.Role>(
            "{\"key\":\"viewer\",\"name\":\"Viewer\",\"permissions\":[\"docs.read\"],\"created_at\":\"2026-08-15T00:00:00Z\"}");
        Assert.NotNull(role);
        Assert.Null(role!.Updated_at);
        var roleJson = JObject.Parse(JsonConvert.SerializeObject(role));
        Assert.False(roleJson.ContainsKey("updated_at"), $"Expected omitted 'updated_at', got: {roleJson}");

        var assignment = JsonConvert.DeserializeObject<Generated.RoleAssignment>(
            "{\"user_id\":\"11111111-1111-1111-1111-111111111111\",\"role_key\":\"viewer\",\"assigned_at\":\"2026-08-15T00:00:00Z\"}");
        Assert.NotNull(assignment);
        Assert.Null(assignment!.Expires_at);
        var assignmentJson = JObject.Parse(JsonConvert.SerializeObject(assignment));
        Assert.False(assignmentJson.ContainsKey("expires_at"), $"Expected omitted 'expires_at', got: {assignmentJson}");
    }

    [Theory]
    [InlineData("Role", "RoleDefinition")]
    [InlineData("Policy", "PolicyDefinition")]
    public void A_composed_schema_inherits_rather_than_repeating_its_base(string derived, string expectedBase)
    {
        // Both of this contract's compositions are "definition plus server-assigned
        // timestamps". If the generator flattened them, the theory above would still
        // pass on the derived type's own properties while the relationship the
        // specification describes had been lost.
        var derivedType = Stub.GetType($"{Namespace}.{derived}");
        var baseType = Stub.GetType($"{Namespace}.{expectedBase}");

        Assert.NotNull(derivedType);
        Assert.NotNull(baseType);
        Assert.Equal(baseType, derivedType!.BaseType);
    }

    [Fact]
    public void The_contract_declares_the_schemas_ADR_0006_measured()
    {
        // ADR-0006 records 17 named schemas for AuthZ. Two are scalar aliases.
        var schemas = Spec.Schemas().ToArray();
        var aliases = schemas.Count(s => Contract.OwnProperties(s.Schema).Count == 0);

        Assert.Equal(17, schemas.Length);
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
