package com.sandrasart.commissionservice.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.AsyncConfigurer;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;

import java.util.concurrent.Executor;

// Bounded pool for commission emails so create, offer, and decline never wait on SMTP.
@Configuration
public class AsyncConfig implements AsyncConfigurer {

    // Wires the executor that @Async methods on GmailNotificationAdapter use.
    @Override
    public Executor getAsyncExecutor() {
        ThreadPoolTaskExecutor executor = new ThreadPoolTaskExecutor();
        // Small core keeps idle mail threads low in local and Azure.
        executor.setCorePoolSize(2);
        // Caps concurrent SMTP sends during a burst of new requests.
        executor.setMaxPoolSize(4);
        // Queues extra notify calls so HTTP threads return before mail finishes.
        executor.setQueueCapacity(50);
        // Easy to spot in logs when debugging email delays.
        executor.setThreadNamePrefix("commission-mail-");
        executor.initialize();
        return executor;
    }
}
