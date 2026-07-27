package com.sandrasart.ai;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.context.annotation.Bean;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.RestTemplate;

@AutoConfiguration
public class CommonAiAutoConfiguration {

    @Bean(name = "openRouterRestTemplate")
    @ConditionalOnMissingBean(name = "openRouterRestTemplate")
    public RestTemplate openRouterRestTemplate() {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(5_000);
        factory.setReadTimeout(60_000);
        return new RestTemplate(factory);
    }

    @Bean
    @ConditionalOnMissingBean
    public AISettingsClient aiSettingsClient(
            @Value("${auth.service.url:http://localhost:8083}") String authServiceUrl,
            @Value("${app.internal.shared-secret:}") String internalSharedSecret,
            @Qualifier("openRouterRestTemplate") RestTemplate openRouterRestTemplate) {
        return new AISettingsClient(authServiceUrl, internalSharedSecret, openRouterRestTemplate);
    }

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
