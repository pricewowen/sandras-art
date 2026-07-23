package com.sandrasart.authservice.repository;

import com.sandrasart.authservice.entity.Admin;
import com.sandrasart.authservice.entity.Customer;
import com.sandrasart.authservice.entity.EmailChangeToken;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface EmailChangeTokenRepository extends JpaRepository<EmailChangeToken, Long> {

    Optional<EmailChangeToken> findByToken(String token);

    List<EmailChangeToken> findByCustomerAndUsedFalse(Customer customer);

    List<EmailChangeToken> findByAdminAndUsedFalse(Admin admin);
}
