package com.sandrasart.common;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

/** Validates non-null values with {@link Emails#isValid}. Null passes (use {@code @NotBlank}). */
public class SandrasEmailValidator implements ConstraintValidator<ValidSandrasEmail, String> {

    @Override
    public boolean isValid(String value, ConstraintValidatorContext context) {
        if (value == null) {
            return true;
        }
        return Emails.isValid(value);
    }
}
