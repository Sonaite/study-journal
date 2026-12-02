package com.tcc.produtividade.services;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Map;
import java.util.Optional;

import com.tcc.produtividade.models.User;
import com.tcc.produtividade.repositories.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.crypto.password.PasswordEncoder;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private UserService userService;

    @Test
    void updatesProfileFieldsOfAuthenticatedOwner() {
        User usuario = new User();
        usuario.setId(7L);
        usuario.setNome("Nome antigo");
        when(userRepository.findById(7L)).thenReturn(Optional.of(usuario));
        when(userRepository.save(usuario)).thenReturn(usuario);

        User atualizado = userService.atualizarPerfil(7L, 7L, Map.of(
                "nome", "Novo nome",
                "email", "novo@example.com",
                "curso", "Engenharia",
                "objetivo", "Aprovar"));

        assertEquals("Novo nome", atualizado.getNome());
        assertEquals("novo@example.com", atualizado.getEmail());
        assertEquals("Engenharia", atualizado.getCurso());
        assertEquals("Aprovar", atualizado.getObjetivo());
        verify(userRepository).save(usuario);
    }

    @Test
    void rejectsProfileUpdateForAnotherUser() {
        assertThrows(AccessDeniedException.class,
                () -> userService.atualizarPerfil(8L, 7L, Map.of("nome", "Outro")));

        verify(userRepository, never()).findById(8L);
        verify(userRepository, never()).save(org.mockito.ArgumentMatchers.any(User.class));
    }

    @Test
    void changesPasswordWithCorrectCurrentPassword() {
        User usuario = new User();
        usuario.setId(7L);
        usuario.setSenha("$2a$senha-antiga");
        when(userRepository.findById(7L)).thenReturn(Optional.of(usuario));
        when(passwordEncoder.matches("senha-antiga", "$2a$senha-antiga")).thenReturn(true);
        when(passwordEncoder.encode("senha-nova")).thenReturn("$2a$senha-nova");
        when(userRepository.save(usuario)).thenReturn(usuario);

        userService.alterarSenha(7L, 7L, "senha-antiga", "senha-nova");

        assertEquals("$2a$senha-nova", usuario.getSenha());
        verify(userRepository).save(usuario);
    }

    @Test
    void rejectsWrongCurrentPassword() {
        User usuario = new User();
        usuario.setId(7L);
        usuario.setSenha("$2a$senha-antiga");
        when(userRepository.findById(7L)).thenReturn(Optional.of(usuario));
        when(passwordEncoder.matches("senha-incorreta", "$2a$senha-antiga")).thenReturn(false);

        RuntimeException exception = assertThrows(RuntimeException.class,
                () -> userService.alterarSenha(7L, 7L, "senha-incorreta", "senha-nova"));

        assertEquals("A senha atual está incorreta.", exception.getMessage());
        verify(userRepository, never()).save(usuario);
    }

    @Test
    void deletesOwnAccountAndRejectsAnotherUsersAccount() {
        User usuario = new User();
        usuario.setId(7L);
        when(userRepository.findById(7L)).thenReturn(Optional.of(usuario));

        userService.excluirConta(7L, 7L);

        verify(userRepository).delete(usuario);
        assertThrows(AccessDeniedException.class,
                () -> userService.excluirConta(8L, 7L));
        verify(userRepository, never()).delete(org.mockito.ArgumentMatchers.argThat(
                user -> user != null && Long.valueOf(8L).equals(user.getId())));
    }

    @Test
    void rejectsDeletionWhenUserDoesNotExist() {
        when(userRepository.findById(7L)).thenReturn(Optional.empty());

        RuntimeException exception = assertThrows(RuntimeException.class,
                () -> userService.excluirConta(7L, 7L));

        assertEquals("Usuário não encontrado", exception.getMessage());
        verify(userRepository, never()).delete(org.mockito.ArgumentMatchers.any(User.class));
    }
}
