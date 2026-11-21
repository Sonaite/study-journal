package com.tcc.produtividade.dto;

import java.time.LocalDateTime;

import com.tcc.produtividade.models.User;

public record UserResponse(
        Long id,
        String nome,
        String email,
        String curso,
        String objetivo,
        Boolean onboardingComplete,
        LocalDateTime dataCadastro) {

    public static UserResponse from(User user) {
        return new UserResponse(
                user.getId(),
                user.getNome(),
                user.getEmail(),
                user.getCurso(),
                user.getObjetivo(),
                user.getOnboardingComplete(),
                user.getDataCadastro());
    }
}
