package com.sandrasart.orderservice.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.AsyncConfigurer;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;

import java.util.concurrent.Executor;

// Bounded pool for order emails so create and status-update never wait on SMTP.
// Mirrors commission-service AsyncConfig. Keeps mail hops off the HTTP request thread.
@Configuration
public class AsyncConfig implements AsyncConfigurer {

    // Wires the executor that @Async methods on GmailNotificationAdapter use.
    @Override
    public Executor getAsyncExecutor() {
        ThreadPoolTaskExecutor executor = new ThreadPoolTaskExecutor();
        // Small core keeps idle mail threads low in local and Azure.
        executor.setCorePoolSize(2);
        // Caps concurrent SMTP sends during a burst of paid webhooks.
        executor.setMaxPoolSize(4);
        // Queues extra notify calls so HTTP threads return before mail finishes.
        executor.setQueueCapacity(50);
        // Easy to spot in logs when debugging email delays.
        executor.setThreadNamePrefix("order-mail-");
        executor.initialize();
        return executor;
    }
}
