package com.tcc.produtividade.services;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Optional;

import com.tcc.produtividade.models.User;
import com.tcc.produtividade.repositories.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private AuthService authService;

    @Test
    void registersUserWithEncodedPasswordAndIncompleteOnboarding() {
        User usuario = new User();
        usuario.setNome("Estudante");
        usuario.setEmail("estudante@example.com");
        usuario.setSenha("senha");
        usuario.setCurso("Sistemas de Informação");
        usuario.setObjetivo("Organizar os estudos");

        when(userRepository.findByEmail("estudante@example.com")).thenReturn(Optional.empty());
        when(passwordEncoder.encode("senha")).thenReturn("$2a$encoded");
        when(userRepository.saveAndFlush(usuario)).thenAnswer(invocation -> invocation.getArgument(0));

        User registrado = authService.cadastrarUsuario(usuario);

        assertEquals("$2a$encoded", registrado.getSenha());
        assertFalse(registrado.getOnboardingComplete());
        assertNull(registrado.getId());
        assertNull(registrado.getAnotacoes());
        assertNull(registrado.getDisciplinas());
        assertNull(registrado.getHabitos());
        assertNull(registrado.getMetas());
        assertNull(registrado.getRegistrosEstudo());
        verify(userRepository).saveAndFlush(usuario);
    }

    @Test
    void rejectsDuplicateEmail() {
        User usuario = new User();
        usuario.setEmail("existente@example.com");
        usuario.setSenha("senha");
        when(userRepository.findByEmail("existente@example.com"))
                .thenReturn(Optional.of(new User()));

        RuntimeException exception = assertThrows(RuntimeException.class,
                () -> authService.cadastrarUsuario(usuario));

        assertEquals("Erro: Este e-mail já está cadastrado no sistema!", exception.getMessage());
        verify(passwordEncoder, never()).encode("senha");
        verify(userRepository, never()).saveAndFlush(usuario);
    }

    @Test
    void findsUserByIdAndUpdatesUser() {
        User usuario = new User();
        usuario.setId(7L);
        usuario.setNome("Estudante");
        when(userRepository.findById(7L)).thenReturn(Optional.of(usuario));
        when(userRepository.saveAndFlush(usuario)).thenReturn(usuario);

        assertEquals(Optional.of(usuario), authService.BuscarPorId(7L));
        assertEquals(usuario, authService.AtualizarUsuario(usuario));

        verify(userRepository).saveAndFlush(usuario);
    }
}
