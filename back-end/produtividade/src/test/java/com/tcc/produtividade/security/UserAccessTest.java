package com.tcc.produtividade.security;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.Test;
import org.springframework.security.access.AccessDeniedException;

class UserAccessTest {

    @Test
    void allowsTheAuthenticatedOwner() {
        assertDoesNotThrow(() -> UserAccess.requireOwner(7L, 7L));
    }

    @Test
    void rejectsAnotherUsersRecords() {
        assertThrows(AccessDeniedException.class, () -> UserAccess.requireOwner(8L, 7L));
    }

    @Test
    void rejectsMissingOwnerIds() {
        assertThrows(AccessDeniedException.class, () -> UserAccess.requireOwner(null, 7L));
    }
}
