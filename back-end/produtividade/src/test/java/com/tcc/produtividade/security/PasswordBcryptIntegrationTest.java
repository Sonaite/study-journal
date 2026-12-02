package com.tcc.produtividade.security;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.sql.Connection;
import java.sql.SQLException;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import com.tcc.produtividade.models.User;
import com.tcc.produtividade.repositories.UserRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import javax.sql.DataSource;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(locations = "classpath:/application.properties")
@Transactional
class PasswordBcryptIntegrationTest {

    private static final String EMAIL = "rnf01@example.test";
    private static final String ORIGINAL_PASSWORD = "senha-original-de-teste";
    private static final String UPDATED_PASSWORD = "senha-atualizada-de-teste";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private DataSource dataSource;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private UserRepository userRepository;

    @PersistenceContext
    private EntityManager entityManager;

    @BeforeEach
    void verifiesTheIsolatedH2DataSource() throws SQLException {
        try (Connection connection = dataSource.getConnection()) {
            assertTrue(
                    connection.getMetaData().getURL().startsWith("jdbc:h2:mem:study_journal_rnf02"),
                    "O teste RNF01 deve usar exclusivamente o banco H2 em memória."
            );
        }
        assertTrue(passwordEncoder instanceof BCryptPasswordEncoder);
    }

    @Test
    void registrationPersistsABcryptHashAndOnlyTheCorrectPasswordAuthenticates() throws Exception {
        cadastrarUsuario(EMAIL, ORIGINAL_PASSWORD);
        User registrado = userRepository.findByEmail(EMAIL).orElseThrow();
        String hashArmazenado = registrado.getSenha();

        assertNotEquals(ORIGINAL_PASSWORD, hashArmazenado);
        assertTrue(passwordEncoder.matches(ORIGINAL_PASSWORD, hashArmazenado));
        assertFalse(passwordEncoder.matches("senha-incorreta-de-teste", hashArmazenado));

        LoginAttempt loginCorreto = tentarLogin(EMAIL, ORIGINAL_PASSWORD);
        assertEquals(200, loginCorreto.result().getResponse().getStatus());

        LoginAttempt loginIncorreto = tentarLogin(EMAIL, "senha-incorreta-de-teste");
        assertEquals(401, loginIncorreto.result().getResponse().getStatus());
    }

    @Test
    void passwordChangePersistsANewBcryptHashAndRejectsTheOldPassword() throws Exception {
        cadastrarUsuario(EMAIL, ORIGINAL_PASSWORD);
        User registrado = userRepository.findByEmail(EMAIL).orElseThrow();
        Long userId = registrado.getId();
        String hashOriginal = registrado.getSenha();

        LoginAttempt login = tentarLogin(EMAIL, ORIGINAL_PASSWORD);
        assertEquals(200, login.result().getResponse().getStatus());
        assertNotNull(login.session());

        mockMvc.perform(put("/api/usuarios/{id}/senha", userId)
                        .session(login.session())
                        .header("X-CSRF-TOKEN", login.csrfToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "senhaAtual": "senha-original-de-teste",
                                  "novaSenha": "senha-atualizada-de-teste"
                                }
                                """))
                .andExpect(status().isNoContent());

        entityManager.flush();
        entityManager.clear();
        User atualizado = userRepository.findById(userId).orElseThrow();
        String hashAtualizado = atualizado.getSenha();

        assertNotEquals(hashOriginal, hashAtualizado);
        assertNotEquals(UPDATED_PASSWORD, hashAtualizado);
        assertTrue(passwordEncoder.matches(UPDATED_PASSWORD, hashAtualizado));
        assertFalse(passwordEncoder.matches(ORIGINAL_PASSWORD, hashAtualizado));

        LoginAttempt loginNovo = tentarLogin(EMAIL, UPDATED_PASSWORD);
        assertEquals(200, loginNovo.result().getResponse().getStatus());
        LoginAttempt loginAntigo = tentarLogin(EMAIL, ORIGINAL_PASSWORD);
        assertEquals(401, loginAntigo.result().getResponse().getStatus());
    }

    private void cadastrarUsuario(String email, String senha) throws Exception {
        CsrfSession csrfSession = obterCsrfSession();
        mockMvc.perform(post("/api/autenticacao/cadastro")
                        .session(csrfSession.session())
                        .header("X-CSRF-TOKEN", csrfSession.token())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "nome": "Conta de teste RNF01",
                                  "email": "%s",
                                  "senha": "%s",
                                  "objetivo": "Validar armazenamento BCrypt"
                                }
                                """.formatted(email, senha)))
                .andExpect(status().isOk());
    }

    private LoginAttempt tentarLogin(String email, String senha) throws Exception {
        CsrfSession csrfSession = obterCsrfSession();
        MvcResult result = mockMvc.perform(post("/api/autenticacao/login")
                        .session(csrfSession.session())
                        .header("X-CSRF-TOKEN", csrfSession.token())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email": "%s", "senha": "%s"}
                                """.formatted(email, senha)))
                .andReturn();

        MockHttpSession authenticatedSession =
                (MockHttpSession) result.getRequest().getSession(false);
        return new LoginAttempt(result, authenticatedSession, csrfSession.token());
    }

    private CsrfSession obterCsrfSession() throws Exception {
        MvcResult result = mockMvc.perform(get("/api/autenticacao/csrf"))
                .andExpect(status().isOk())
                .andReturn();
        Matcher tokenMatcher = Pattern.compile("\"token\":\"([^\"]+)\"")
                .matcher(result.getResponse().getContentAsString());
        assertTrue(tokenMatcher.find(), "A resposta de CSRF deve conter um token.");

        MockHttpSession session = (MockHttpSession) result.getRequest().getSession(false);
        assertNotNull(session);
        return new CsrfSession(session, tokenMatcher.group(1));
    }

    private record CsrfSession(MockHttpSession session, String token) {
    }

    private record LoginAttempt(MvcResult result, MockHttpSession session, String csrfToken) {
    }
}
