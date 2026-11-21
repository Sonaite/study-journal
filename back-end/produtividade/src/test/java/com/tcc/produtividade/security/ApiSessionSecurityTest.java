package com.tcc.produtividade.security;

import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.Optional;

import com.tcc.produtividade.controller.AuthController;
import com.tcc.produtividade.controller.MetaController;
import com.tcc.produtividade.models.User;
import com.tcc.produtividade.repositories.UserRepository;
import com.tcc.produtividade.services.AuthService;
import com.tcc.produtividade.services.MetaService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@WebMvcTest(controllers = {AuthController.class, MetaController.class})
@Import(com.tcc.produtividade.config.SecurityConfig.class)
class ApiSessionSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private AuthService authService;

    @MockitoBean
    private MetaService metaService;

    @MockitoBean
    private UserRepository userRepository;

    @Test
    void deniesAnonymousRequestsToApi() throws Exception {
        mockMvc.perform(get("/api/metas/usuario/7"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void requiresCsrfTokenForUnsafeRequests() throws Exception {
        mockMvc.perform(post("/api/autenticacao/cadastro")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void persistsLoginInSessionAndRejectsAnotherOwnersData() throws Exception {
        User user = new User();
        user.setId(7L);
        user.setNome("Estudante");
        user.setEmail("estudante@example.com");
        user.setSenha(new BCryptPasswordEncoder().encode("senha"));
        when(userRepository.findByEmail("estudante@example.com")).thenReturn(Optional.of(user));
        when(authService.BuscarPorId(7L)).thenReturn(Optional.of(user));

        MvcResult csrfResult = mockMvc.perform(get("/api/autenticacao/csrf"))
                .andExpect(status().isOk())
                .andReturn();
        String csrfToken = csrfResult.getResponse().getContentAsString()
                .replaceAll("^\\{\"token\":\"([^\"]+)\"}$", "$1");
        MockHttpSession session = (MockHttpSession) csrfResult.getRequest().getSession(false);

        MvcResult loginResult = mockMvc.perform(post("/api/autenticacao/login")
                        .session(session)
                        .header("X-CSRF-TOKEN", csrfToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"estudante@example.com\",\"senha\":\"senha\"}"))
                .andExpect(status().isOk())
                .andReturn();
        MockHttpSession authenticatedSession = (MockHttpSession) loginResult.getRequest().getSession(false);

        mockMvc.perform(get("/api/autenticacao/sessao").session(authenticatedSession))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(7));

        mockMvc.perform(get("/api/metas/usuario/8").session(authenticatedSession))
                .andExpect(status().isForbidden());
        verify(metaService, never()).listarMetasPorUsuario(8L);
    }
}
