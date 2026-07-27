package com.sandrasart.security;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;

/**
 * Shared role checks for microservice controllers.
 * JWT filter stores authorities as ROLE_ADMIN, ROLE_SUPER_ADMIN, ROLE_CUSTOMER.
 */
// Helpers that read Spring SecurityContext after JwtAuthFilter has run.
// Controllers call these instead of repeating ROLE_ string checks.
// Data hop: JWT role claim becomes ROLE_ prefixed authority, then these methods inspect it.
public final class SecurityRoles {

    // Utility class only. No instances.
    private SecurityRoles() {
    }

    /** True when the caller is an admin desk identity (ADMIN or SUPER_ADMIN). */
    // Used by staff-only endpoints across services.
    public static boolean isStaff(Authentication authentication) {
        // No auth object means the filter never set a user.
        if (authentication == null
                // Unauthenticated requests must not pass staff checks.
                || !authentication.isAuthenticated()
                // Spring's anonymous placeholder is not a real logged-in user.
                || "anonymousUser".equalsIgnoreCase(String.valueOf(authentication.getPrincipal()))) {
            return false;
        }
        // Walk authorities placed by JwtAuthFilter from the JWT role claim.
        for (GrantedAuthority authority : authentication.getAuthorities()) {
            String role = authority.getAuthority();
            // ADMIN or SUPER_ADMIN both count as desk staff.
            if ("ROLE_ADMIN".equals(role) || "ROLE_SUPER_ADMIN".equals(role)) {
                return true;
            }
        }
        // Customer or unknown roles are not staff.
        return false;
    }

    /** True when the caller has ROLE_SUPER_ADMIN. */
    // Narrower check for the highest privilege desk role.
    public static boolean isSuperAdmin(Authentication authentication) {
        // Same anonymous and null guards as isStaff.
        if (authentication == null
                || !authentication.isAuthenticated()
                || "anonymousUser".equalsIgnoreCase(String.valueOf(authentication.getPrincipal()))) {
            return false;
        }
        // Only SUPER_ADMIN matches. ADMIN alone is not enough here.
        for (GrantedAuthority authority : authentication.getAuthorities()) {
            if ("ROLE_SUPER_ADMIN".equals(authority.getAuthority())) {
                return true;
            }
        }
        return false;
    }
}
