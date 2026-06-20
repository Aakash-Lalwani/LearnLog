package com.learnlog.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private static final Logger logger = LoggerFactory.getLogger(EmailService.class);
    private final JavaMailSender mailSender;

    public EmailService(@Autowired(required = false) JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendOtpEmail(String to, String otp) {
        String subject = "LearnLog - Your OTP Verification Code";
        String text = "Welcome to LearnLog!\n\n" +
                "Your OTP verification code is: " + otp + "\n\n" +
                "This code will expire in 10 minutes.\n\n" +
                "Know why you study, before you wonder why you're failing.";

        // Log the OTP prominently in the console for easy debugging/local verification
        logger.info("\n\n" +
                "==================================================\n" +
                " LEARNLOG OTP GENERATED FOR: {}\n" +
                " OTP CODE: {}\n" +
                "==================================================\n", to, otp);

        try {
            if (mailSender == null) {
                logger.warn("JavaMailSender is not configured. Falling back to console log for OTP.");
                return;
            }
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(to);
            message.setSubject(subject);
            message.setText(text);
            mailSender.send(message);
            logger.info("OTP verification email sent successfully to {}", to);
        } catch (Exception e) {
            logger.error("Failed to send email to {}. Error: {}. Falling back to console OTP logging.", to, e.getMessage());
        }
    }
}
