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

app.MapGet("/items", async () =>
{
    await using var connection = CreateConnection();
    await connection.OpenAsync();

    await using var command = connection.CreateCommand();
    command.CommandText = "SELECT SKU, Descrizione, Prezzo FROM Items";

    var items = new List<Item>();
    await using var reader = await command.ExecuteReaderAsync();

    while (await reader.ReadAsync())
    {
        items.Add(new Item(
            reader.GetString(0),
            reader.GetString(1),
            reader.GetDecimal(2)));
    }

    return Results.Ok(items);
});

app.MapGet("/items/{id}", async (string id) =>
{
    await using var connection = CreateConnection();
    await connection.OpenAsync();

    await using var command = connection.CreateCommand();
    command.CommandText = "SELECT SKU, Descrizione, Prezzo FROM Items WHERE SKU = @sku";
    AddParameter(command, "@sku", id);

    await using var reader = await command.ExecuteReaderAsync();
    if (!await reader.ReadAsync())
    {
        return Results.NotFound();
    }

    var item = new Item(
        reader.GetString(0),
        reader.GetString(1),
        reader.GetDecimal(2));

    return Results.Ok(item);
});

app.MapPost("/items", async (Item item) =>
{
    await using var connection = CreateConnection();
    await connection.OpenAsync();

    await using var command = connection.CreateCommand();
    command.CommandText = """
        INSERT INTO Items (SKU, Descrizione, Prezzo)
        VALUES (@sku, @descrizione, @prezzo)
        """;
    AddParameter(command, "@sku", item.SKU);
    AddParameter(command, "@descrizione", item.Descrizione);
    AddParameter(command, "@prezzo", item.Prezzo);

    await command.ExecuteNonQueryAsync();

    return Results.Created($"/items/{item.SKU}", item);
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

record Item(string SKU, string Descrizione, decimal Prezzo);
