package com.cognitivecare.config;

import java.time.Duration;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.RestClient;

@Configuration
public class AiServiceConfig {

    @Bean("aiServiceRestClient")
    public RestClient aiServiceRestClient(
            @Value("${cognitive-care.ai-service.base-url}")
            String baseUrl,

            @Value("${cognitive-care.ai-service.connect-timeout-ms}")
            int connectTimeoutMs,

            @Value("${cognitive-care.ai-service.read-timeout-ms}")
            int readTimeoutMs) {

        SimpleClientHttpRequestFactory requestFactory =
                new SimpleClientHttpRequestFactory();

        requestFactory.setConnectTimeout(
                Duration.ofMillis(connectTimeoutMs));

        requestFactory.setReadTimeout(
                Duration.ofMillis(readTimeoutMs));

        return RestClient.builder()
                .baseUrl(baseUrl)
                .requestFactory(requestFactory)
                .build();
    }
}
