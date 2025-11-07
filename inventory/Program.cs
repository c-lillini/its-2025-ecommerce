using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Microsoft.Data.Sqlite;
using System.Data.Common;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();

var sqlServerConnectionString = builder.Configuration.GetConnectionString("Catalog");

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();

app.MapGet("/stock/{id}", async (string id) =>
{
    await using var connection = CreateConnection();
    await connection.OpenAsync();

    await using var command = connection.CreateCommand();
    command.CommandText = "SELECT SKU, Giacenza FROM Items WHERE SKU = @sku";
    AddParameter(command, "@sku", id);

    await using var reader = await command.ExecuteReaderAsync();
    if (!await reader.ReadAsync())
    {
        return Results.NotFound();
    }

    var item = new Item(
        reader.GetString(0),
        reader.GetInt64(1));

    return Results.Ok(item);
});

app.MapPut("/stock/{id}", async (string id, [FromBody] Variazione variazione) =>
{
    await using var connection = CreateConnection();
    await connection.OpenAsync();

    await using var command = connection.CreateCommand();
    command.CommandText = """
        UPDATE Items
        SET Giacenza=Giacenza+(@variazione) 
        WHERE SKU=@sku
        """;
    AddParameter(command, "@sku", id);
    AddParameter(command, "@variazione", variazione.QuantitaVariazione);

    await command.ExecuteNonQueryAsync();

    return Results.Ok();
});

app.Run();

DbConnection CreateConnection()
{
    return new SqlConnection(sqlServerConnectionString);
}

void AddParameter(DbCommand command, string name, object value)
{
    var parameter = command.CreateParameter();
    parameter.ParameterName = name;
    parameter.Value = value;
    command.Parameters.Add(parameter);
}

record Item(string SKU, Int64 Giacenza);
record Variazione(int QuantitaVariazione);
