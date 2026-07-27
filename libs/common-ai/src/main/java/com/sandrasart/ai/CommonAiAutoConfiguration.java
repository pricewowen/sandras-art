package com.sandrasart.ai;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.context.annotation.Bean;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.RestTemplate;

// Spring Boot auto-config for services that depend on common-ai.
// Wires the RestTemplate, AISettingsClient, and OpenRouterClient when the service has not defined its own.
@AutoConfiguration
public class CommonAiAutoConfiguration {

    // Shared HTTP client for OpenRouter calls and auth-service AI settings fetches.
    // Conditional so a service can replace it with a custom bean of the same name.
    @Bean(name = "openRouterRestTemplate")
    @ConditionalOnMissingBean(name = "openRouterRestTemplate")
    public RestTemplate openRouterRestTemplate() {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        // Fail fast if OpenRouter or auth-service will not accept a TCP connect.
        factory.setConnectTimeout(5_000);
        // Completions can take a while. Sixty seconds covers slower models.
        factory.setReadTimeout(60_000);
        return new RestTemplate(factory);
    }

    // Loads OpenRouter key and desk AI toggle from auth-service on :8083 by default.
    // app.internal.shared-secret must match auth-service or the internal hop fails closed.
    @Bean
    @ConditionalOnMissingBean
    public AISettingsClient aiSettingsClient(
            @Value("${auth.service.url:http://localhost:8083}") String authServiceUrl,
            @Value("${app.internal.shared-secret:}") String internalSharedSecret,
            @Qualifier("openRouterRestTemplate") RestTemplate openRouterRestTemplate) {
        return new AISettingsClient(authServiceUrl, internalSharedSecret, openRouterRestTemplate);
    }

    // Chat completions client. Asks AISettingsClient for the key, then posts to OpenRouter.
    // Model and attribution headers come from properties so ops can change them without code edits.
    @Bean
    @ConditionalOnMissingBean
    public OpenRouterClient openRouterClient(
            AISettingsClient aiSettingsClient,
            @Qualifier("openRouterRestTemplate") RestTemplate openRouterRestTemplate,
            @Value("${ai.openrouter.model:openai/gpt-4o-mini}") String model,
            @Value("${ai.openrouter.http-referer:https://sandraarmstrong.com}") String httpReferer,
            @Value("${ai.openrouter.title:Sandra Armstrong Admin Assistance}") String title) {
        return new OpenRouterClient(aiSettingsClient, openRouterRestTemplate, model, httpReferer, title);
    }
}
