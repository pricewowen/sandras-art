package com.sandrasart.authservice.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.AsyncConfigurer;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;

import java.util.concurrent.Executor;

// Bounded pool for @Async auth emails so register and forgot-password never wait on SMTP.
// EmailNotificationService methods run on these threads after the HTTP response is prepared.
@Configuration
public class AsyncConfig implements AsyncConfigurer {

    // Small pool is enough for verification, reset, welcome, and email-change mail.
    @Override
    public Executor getAsyncExecutor() {
        ThreadPoolTaskExecutor executor = new ThreadPoolTaskExecutor();
        // Keep two workers warm for typical signup and reset traffic.
        executor.setCorePoolSize(2);
        // Cap growth so a mail storm cannot exhaust the JVM.
        executor.setMaxPoolSize(4);
        // Queue pending sends when both workers are busy.
        executor.setQueueCapacity(50);
        // Thread names show up in logs next to [EMAIL] lines.
        executor.setThreadNamePrefix("auth-mail-");
        executor.initialize();
        return executor;
    }
}
