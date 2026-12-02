package com.tcc.produtividade.security;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;

import com.tcc.produtividade.controller.UserController;
import com.tcc.produtividade.models.User;
import com.tcc.produtividade.repositories.UserRepository;
import com.tcc.produtividade.services.UserService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(controllers = UserController.class)
@Import(com.tcc.produtividade.config.SecurityConfig.class)
class UserAccountControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private UserService userService;

    @MockitoBean
    private UserRepository userRepository;

    @Test
    void updatesOwnProfile() throws Exception {
        User atualizado = new User();
        atualizado.setId(7L);
        atualizado.setNome("Novo nome");
        atualizado.setEmail("novo@example.com");
        atualizado.setCurso("Engenharia");
        atualizado.setObjetivo("Concluir o TCC");
        when(userService.atualizarPerfil(eq(7L), eq(7L), any())).thenReturn(atualizado);

        mockMvc.perform(put("/api/usuarios/7")
                        .with(authentication(LongPrincipal.authentication(7L)))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "nome": "Novo nome",
                                  "email": "novo@example.com",
                                  "curso": "Engenharia",
                                  "objetivo": "Concluir o TCC"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(7))
                .andExpect(jsonPath("$.nome").value("Novo nome"))
                .andExpect(jsonPath("$.email").value("novo@example.com"));
    }

    @Test
    void rejectsProfileUpdateForAnotherUser() throws Exception {
        mockMvc.perform(put("/api/usuarios/8")
                        .with(authentication(LongPrincipal.authentication(7L)))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nome\":\"Outro\"}"))
                .andExpect(status().isForbidden());

        verify(userService, never()).atualizarPerfil(eq(8L), eq(7L), any());
    }

    @Test
    void changesOwnPasswordAndRejectsWrongCurrentPassword() throws Exception {
        mockMvc.perform(put("/api/usuarios/7/senha")
                        .with(authentication(LongPrincipal.authentication(7L)))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "senhaAtual": "senha-antiga",
                                  "novaSenha": "senha-nova"
                                }
                                """))
                .andExpect(status().isNoContent());

        org.mockito.Mockito.doThrow(new RuntimeException("A senha atual está incorreta."))
                .when(userService).alterarSenha(7L, 7L, "incorreta", "senha-nova");

        mockMvc.perform(put("/api/usuarios/7/senha")
                        .with(authentication(LongPrincipal.authentication(7L)))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "senhaAtual": "incorreta",
                                  "novaSenha": "senha-nova"
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(content().string("A senha atual está incorreta."));
    }

    @Test
    void deletesOwnAccountAndRejectsAnotherUser() throws Exception {
        mockMvc.perform(delete("/api/usuarios/7")
                        .with(authentication(LongPrincipal.authentication(7L)))
                        .with(csrf()))
                .andExpect(status().isNoContent());

        verify(userService).excluirConta(7L, 7L);

        mockMvc.perform(delete("/api/usuarios/8")
                        .with(authentication(LongPrincipal.authentication(7L)))
                        .with(csrf()))
                .andExpect(status().isForbidden());

        verify(userService, never()).excluirConta(8L, 7L);
    }

    private static final class LongPrincipal {
        private static UsernamePasswordAuthenticationToken authentication(Long id) {
            return UsernamePasswordAuthenticationToken.authenticated(
                    id,
                    null,
                    List.of(new SimpleGrantedAuthority("ROLE_USER")));
        }
    }
}
