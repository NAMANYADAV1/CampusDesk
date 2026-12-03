using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Serialization;
using StudentManagement.Api.DTOs;
using StudentManagement.Api.Interfaces;

namespace StudentManagement.Api.Services;

public sealed class StudentChatService(
    HttpClient httpClient,
    IConfiguration configuration,
    ILogger<StudentChatService> logger) : IStudentChatService
{
    private const string SystemPrompt =
        "You are CampusDesk's student support assistant. Help students use the CampusDesk " +
        "student management system and provide friendly, general student guidance. Do not " +
        "invent campus policies, deadlines, course details, fees, or account information. " +
        "If a question needs information you do not have, say so and suggest contacting " +
        "their teacher or administrator. Never request passwords, authentication tokens, " +
        "or payment details. Keep answers clear and concise.";

    private const string OpenRouterUrl = "https://openrouter.ai/api/v1/chat/completions";
    private const string DefaultModel = "openai/gpt-4o-mini";

    private string? ApiKey => configuration["OPENROUTER_API_KEY"];
    public bool IsConfigured => !string.IsNullOrWhiteSpace(ApiKey);

    public async Task<string> ReplyAsync(
        StudentChatRequest request,
        CancellationToken cancellationToken)
    {
        var apiKey = ApiKey;
        if (string.IsNullOrWhiteSpace(apiKey))
        {
            throw new InvalidOperationException("The student assistant is not configured.");
        }

        using var httpRequest = new HttpRequestMessage(HttpMethod.Post, OpenRouterUrl);
        httpRequest.Headers.Authorization = new AuthenticationHeaderValue("Bearer", apiKey);
        httpRequest.Headers.Add("X-Title", "CampusDesk Student Assistant");

        var messages = new List<object> { new { role = "system", content = SystemPrompt } };
        messages.AddRange(request.History.Select(message => (object)new
        {
            role = message.Role,
            content = message.Content.Trim()
        }));
        messages.Add(new { role = "user", content = request.Message.Trim() });

        httpRequest.Content = JsonContent.Create(new
        {
            model = configuration["OPENROUTER_MODEL"] ?? DefaultModel,
            messages
        });

        try
        {
            using var response = await httpClient.SendAsync(httpRequest, cancellationToken);
            if (!response.IsSuccessStatusCode)
            {
                logger.LogWarning(
                    "OpenRouter returned HTTP {StatusCode} for the student chat request.",
                    (int)response.StatusCode);
                throw new StudentChatProviderException();
            }

            var completion = await response.Content.ReadFromJsonAsync<OpenRouterResponse>(
                cancellationToken);
            var reply = completion?.Choices?.FirstOrDefault()?.Message?.Content?.Trim();
            if (string.IsNullOrWhiteSpace(reply))
            {
                logger.LogWarning("OpenRouter returned an empty student chat response.");
                throw new StudentChatProviderException();
            }

            return reply;
        }
        catch (HttpRequestException exception)
        {
            logger.LogWarning(
                "OpenRouter request failed with {ExceptionType}.",
                exception.GetType().Name);
            throw new StudentChatProviderException();
        }
        catch (OperationCanceledException) when (!cancellationToken.IsCancellationRequested)
        {
            logger.LogWarning("OpenRouter request timed out.");
            throw new StudentChatProviderException();
        }
        catch (JsonException)
        {
            logger.LogWarning("OpenRouter returned an invalid student chat response.");
            throw new StudentChatProviderException();
        }
    }

    private sealed record OpenRouterResponse(
        [property: JsonPropertyName("choices")] List<OpenRouterChoice>? Choices);

    private sealed record OpenRouterChoice(
        [property: JsonPropertyName("message")] OpenRouterMessage? Message);

    private sealed record OpenRouterMessage(
        [property: JsonPropertyName("content")] string? Content);
}

public sealed class StudentChatProviderException : Exception
{
}
