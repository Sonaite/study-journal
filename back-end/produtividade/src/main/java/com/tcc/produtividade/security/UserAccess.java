package com.tcc.produtividade.security;

import java.util.Objects;

import org.springframework.security.access.AccessDeniedException;

public final class UserAccess {

    private UserAccess() {
    }

    public static void requireOwner(Long ownerId, Long authenticatedUserId) {
        if (ownerId == null || !Objects.equals(ownerId, authenticatedUserId)) {
            throw new AccessDeniedException("Acesso negado.");
        }
    }
}
