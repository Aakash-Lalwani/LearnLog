package com.learnlog.service;

import com.learnlog.dto.*;
import com.learnlog.entity.User;
import com.learnlog.enums.Plan;
import com.learnlog.enums.Role;
import com.learnlog.exception.CustomException;
import com.learnlog.repository.UserRepository;
import com.learnlog.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Random;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final EmailService emailService;
    private final UserService userService;
    private final Random random = new Random();

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            EmailService emailService,
            UserService userService
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.emailService = emailService;
        this.userService = userService;
    }

    @Transactional
    public UserResponse register(RegisterRequest request) {
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new CustomException("Email is already registered", HttpStatus.BAD_REQUEST);
        }

        String otp = generateOtpCode();
        
        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role(request.getRole() != null ? request.getRole() : Role.STUDENT)
                .year(request.getYear())
                .stream(request.getStream())
                .college(request.getCollege())
                .isVerified(false)
                .otpCode(otp)
                .otpExpiry(LocalDateTime.now().plusMinutes(10)) // OTP valid for 10 minutes
                .plan(Plan.FREE)
                .build();

        User savedUser = userRepository.save(user);
        
        // Send OTP email asynchronously / run-safe helper
        emailService.sendOtpEmail(savedUser.getEmail(), otp);

        return userService.mapToUserResponse(savedUser);
    }

    @Transactional
    public UserResponse verifyOtp(VerifyOtpRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new CustomException("User not found", HttpStatus.NOT_FOUND));

        if (user.isVerified()) {
            throw new CustomException("Email is already verified", HttpStatus.BAD_REQUEST);
        }

        if (user.getOtpExpiry() == null || user.getOtpExpiry().isBefore(LocalDateTime.now())) {
            throw new CustomException("OTP code has expired", HttpStatus.BAD_REQUEST);
        }

        if (user.getOtpCode() == null || !user.getOtpCode().equals(request.getOtpCode())) {
            throw new CustomException("Invalid OTP code", HttpStatus.BAD_REQUEST);
        }

        user.setVerified(true);
        user.setOtpCode(null);
        user.setOtpExpiry(null);
        
        User verifiedUser = userRepository.save(user);
        return userService.mapToUserResponse(verifiedUser);
    }

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new CustomException("Invalid email or password", HttpStatus.UNAUTHORIZED));

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new CustomException("Invalid email or password", HttpStatus.UNAUTHORIZED);
        }

        if (!user.isVerified()) {
            // Regeregated and resend OTP if they try logging in but aren't verified
            String newOtp = generateOtpCode();
            user.setOtpCode(newOtp);
            user.setOtpExpiry(LocalDateTime.now().plusMinutes(10));
            userRepository.save(user);
            emailService.sendOtpEmail(user.getEmail(), newOtp);
            
            throw new CustomException("Account is not verified. A new OTP has been sent to your email.", HttpStatus.FORBIDDEN);
        }

        String accessToken = jwtService.generateAccessToken(user.getId().toString(), user.getEmail(), user.getRole().name());
        String refreshToken = jwtService.generateRefreshToken(user.getEmail());

        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .user(userService.mapToUserResponse(user))
                .build();
    }

    public AuthResponse refresh(RefreshRequest request) {
        String refreshToken = request.getRefreshToken();
        
        try {
            String email = jwtService.extractEmail(refreshToken);
            String tokenType = jwtService.getTokenType(refreshToken);
            
            if (email == null || !"REFRESH".equals(tokenType) || jwtService.isTokenExpired(refreshToken)) {
                throw new CustomException("Invalid or expired refresh token", HttpStatus.UNAUTHORIZED);
            }

            User user = userRepository.findByEmail(email)
                    .orElseThrow(() -> new CustomException("User not found", HttpStatus.NOT_FOUND));

            String newAccessToken = jwtService.generateAccessToken(user.getId().toString(), user.getEmail(), user.getRole().name());
            String newRefreshToken = jwtService.generateRefreshToken(user.getEmail()); // Rotation

            return AuthResponse.builder()
                    .accessToken(newAccessToken)
                    .refreshToken(newRefreshToken)
                    .user(userService.mapToUserResponse(user))
                    .build();
        } catch (Exception e) {
            throw new CustomException("Invalid refresh token", HttpStatus.UNAUTHORIZED);
        }
    }

    @Transactional
    public void forgotPassword(ForgotPasswordRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new CustomException("User not found with email: " + request.getEmail(), HttpStatus.NOT_FOUND));

        String otp = generateOtpCode();
        user.setOtpCode(otp);
        user.setOtpExpiry(LocalDateTime.now().plusMinutes(10));
        userRepository.save(user);

        emailService.sendOtpEmail(user.getEmail(), otp);
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new CustomException("User not found", HttpStatus.NOT_FOUND));

        if (user.getOtpExpiry() == null || user.getOtpExpiry().isBefore(LocalDateTime.now())) {
            throw new CustomException("OTP has expired", HttpStatus.BAD_REQUEST);
        }

        if (user.getOtpCode() == null || !user.getOtpCode().equals(request.getOtpCode())) {
            throw new CustomException("Invalid OTP code", HttpStatus.BAD_REQUEST);
        }

        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        user.setOtpCode(null);
        user.setOtpExpiry(null);
        userRepository.save(user);
    }

    private String generateOtpCode() {
        return String.format("%06d", random.nextInt(1000000));
    }
}
