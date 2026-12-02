package com.tcc.produtividade.security;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;
import java.util.Optional;

import com.tcc.produtividade.controller.AuthController;
import com.tcc.produtividade.models.User;
import com.tcc.produtividade.repositories.UserRepository;
import com.tcc.produtividade.services.AuthService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(controllers = AuthController.class)
@Import(com.tcc.produtividade.config.SecurityConfig.class)
class AuthAccountControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private AuthService authService;

    @MockitoBean
    private AuthenticationManager authenticationManager;

    @MockitoBean
    private UserRepository userRepository;

    @Test
    void registersAccountAndReturnsUserResponse() throws Exception {
        User registrado = new User();
        registrado.setId(7L);
        registrado.setNome("Estudante");
        registrado.setEmail("estudante@example.com");
        registrado.setSenha("$2a$encoded");
        registrado.setOnboardingComplete(false);
        registrado.setCurso("Sistemas de Informação");
        registrado.setObjetivo("Organizar os estudos");
        when(authService.cadastrarUsuario(any(User.class))).thenReturn(registrado);

        mockMvc.perform(post("/api/autenticacao/cadastro")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "nome": "Estudante",
                                  "email": "estudante@example.com",
                                  "senha": "senha",
                                  "curso": "Sistemas de Informação",
                                  "objetivo": "Organizar os estudos"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(7))
                .andExpect(jsonPath("$.nome").value("Estudante"))
                .andExpect(jsonPath("$.email").value("estudante@example.com"))
                .andExpect(jsonPath("$.onboardingComplete").value(false));
    }

    @Test
    void returnsBadRequestForDuplicateEmail() throws Exception {
        when(authService.cadastrarUsuario(any(User.class)))
                .thenThrow(new RuntimeException("Erro: Este e-mail já está cadastrado no sistema!"));

        mockMvc.perform(post("/api/autenticacao/cadastro")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "nome": "Estudante",
                                  "email": "existente@example.com",
                                  "senha": "senha"
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(content().string("Erro: Este e-mail já está cadastrado no sistema!"));
    }

    @Test
    void completesOnboardingForAuthenticatedOwner() throws Exception {
        User usuario = new User();
        usuario.setId(7L);
        usuario.setNome("Estudante");
        usuario.setEmail("estudante@example.com");
        usuario.setOnboardingComplete(false);
        when(authService.BuscarPorId(7L)).thenReturn(Optional.of(usuario));

        mockMvc.perform(put("/api/autenticacao/completar-onboarding/7")
                        .with(authentication(LongPrincipal.authentication(7L)))
                        .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(7))
                .andExpect(jsonPath("$.onboardingComplete").value(true));

        verify(authService).AtualizarUsuario(usuario);
    }

    @Test
    void rejectsOnboardingForAnotherUser() throws Exception {
        mockMvc.perform(put("/api/autenticacao/completar-onboarding/8")
                        .with(authentication(LongPrincipal.authentication(7L)))
                        .with(csrf()))
                .andExpect(status().isForbidden());

        org.mockito.Mockito.verify(authService, org.mockito.Mockito.never())
                .AtualizarUsuario(any(User.class));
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
