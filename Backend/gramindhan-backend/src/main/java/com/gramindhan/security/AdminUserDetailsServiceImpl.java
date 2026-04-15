package com.gramindhan.security;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AdminUserDetailsServiceImpl implements UserDetailsService {

    @Value("${admin.username:admin}")
    private String adminUsername;

    @Value("${admin.password:gramindhan2026}")
    private String adminPassword;

    private final PasswordEncoder passwordEncoder;

    public AdminUserDetailsServiceImpl(PasswordEncoder passwordEncoder) {
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        if (!adminUsername.equals(username)) {
            throw new UsernameNotFoundException("Admin user not found: " + username);
        }

        return new User(
                adminUsername,
                passwordEncoder.encode(adminPassword),
                List.of(new SimpleGrantedAuthority("ROLE_ADMIN"))
        );
    }
}
