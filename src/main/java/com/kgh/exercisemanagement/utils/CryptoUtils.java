package com.kgh.exercisemanagement.utils;

import lombok.experimental.UtilityClass;

import java.math.BigInteger;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;

@UtilityClass
public class CryptoUtils {
    private static final int SALT_LENGTH = 4;
    private static final String FIXED_SALT = "!!ex2%A#";

    public static String hashSha512 (String input, String salt) {
        try {
            String saltedPassword = FIXED_SALT + input + salt;
            MessageDigest md = MessageDigest.getInstance("SHA-512");
            md.update(saltedPassword.getBytes(StandardCharsets.UTF_8));
            return String.format("%0128x", new BigInteger(1, md.digest()));
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException(e);
        }
    }

    public static String getRandomSalt() {
        String charRange = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        SecureRandom secureRandom = new SecureRandom();
        StringBuilder sb = new StringBuilder(SALT_LENGTH);
        for (int i = 0; i < SALT_LENGTH; i++) {
            sb.append(charRange.charAt(secureRandom.nextInt(charRange.length())));
        }
        return sb.toString();
    }
}
