package com.learnlog;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class LearnLogApplication {

    public static void main(String[] args) {
        SpringApplication.run(LearnLogApplication.class, args);
    }
}
