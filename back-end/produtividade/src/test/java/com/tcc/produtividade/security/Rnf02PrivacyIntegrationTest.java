package com.tcc.produtividade.security;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.sql.Connection;
import java.sql.SQLException;
import java.time.LocalDate;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import com.tcc.produtividade.models.Anotacao;
import com.tcc.produtividade.models.Disciplina;
import com.tcc.produtividade.models.Habito;
import com.tcc.produtividade.models.Meta;
import com.tcc.produtividade.models.RegistroEstudo;
import com.tcc.produtividade.models.RegistroHabito;
import com.tcc.produtividade.models.User;
import com.tcc.produtividade.repositories.AnotacaoRepository;
import com.tcc.produtividade.repositories.DisciplinaRepository;
import com.tcc.produtividade.repositories.HabitoRepository;
import com.tcc.produtividade.repositories.MetaRepository;
import com.tcc.produtividade.repositories.RegistroEstudoRepository;
import com.tcc.produtividade.repositories.RegistroHabitoRepository;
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
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(locations = "classpath:/application.properties")
@Transactional
class Rnf02PrivacyIntegrationTest {

    private static final String PASSWORD_A = "senha-de-teste-A";
    private static final String PASSWORD_B = "senha-de-teste-B";
    private static final LocalDate HABIT_DATE = LocalDate.of(2026, 11, 22);

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private DataSource dataSource;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private MetaRepository metaRepository;

    @Autowired
    private HabitoRepository habitoRepository;

    @Autowired
    private RegistroHabitoRepository registroHabitoRepository;

    @Autowired
    private DisciplinaRepository disciplinaRepository;

    @Autowired
    private RegistroEstudoRepository registroEstudoRepository;

    @Autowired
    private AnotacaoRepository anotacaoRepository;

    @PersistenceContext
    private EntityManager entityManager;

    private User usuarioA;
    private User usuarioB;
    private OwnedData dadosA;
    private OwnedData dadosB;
    private AuthenticatedSession sessaoA;
    private AuthenticatedSession sessaoB;
    private String senhaHashB;

    @BeforeEach
    void prepararDadosPersistidosESessoes() throws Exception {
        assertH2Isolado();

        usuarioA = salvarUsuario("Usuário A", "rnf02-a@example.test", PASSWORD_A);
        usuarioB = salvarUsuario("Usuário B", "rnf02-b@example.test", PASSWORD_B);
        senhaHashB = usuarioB.getSenha();
        dadosA = salvarDadosDoUsuario(usuarioA, "A");
        dadosB = salvarDadosDoUsuario(usuarioB, "B");

        sessaoA = autenticar(usuarioA, PASSWORD_A);
        sessaoB = autenticar(usuarioB, PASSWORD_B);
    }

    @Test
    void authenticatesBothUsersAndAllowsEachToReadTheirOwnRecords() throws Exception {
        assertNotEquals(sessaoA.session().getId(), sessaoB.session().getId());

        mockMvc.perform(get("/api/autenticacao/sessao").session(sessaoA.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(usuarioA.getId()));
        mockMvc.perform(get("/api/autenticacao/sessao").session(sessaoB.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(usuarioB.getId()));

        assertOwnCollections(sessaoA, usuarioA, dadosA, "A");
        assertOwnCollections(sessaoB, usuarioB, dadosB, "B");
    }

    @Test
    void deniesUserAAccessToUserBCollections() throws Exception {
        mockMvc.perform(asA(get("/api/metas/usuario/{id}", usuarioB.getId())))
                .andExpect(status().isForbidden());
        mockMvc.perform(asA(get("/api/habitos/usuario/{id}", usuarioB.getId())))
                .andExpect(status().isForbidden());
        mockMvc.perform(asA(get("/api/disciplinas/usuario/{id}", usuarioB.getId())))
                .andExpect(status().isForbidden());
        mockMvc.perform(asA(get("/api/registros/usuario/{id}", usuarioB.getId())))
                .andExpect(status().isForbidden());
        mockMvc.perform(asA(get("/api/anotacoes/usuario/{id}", usuarioB.getId())))
                .andExpect(status().isForbidden());

        assertUserBDataUnchanged();
    }

    @Test
    void acceptsValidCsrfForOwnersAndStillDeniesUserBGoalChanges() throws Exception {
        mockMvc.perform(asAWrite(put("/api/metas/{id}", dadosA.goal().getId()))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "nome": "Meta A atualizada",
                                  "jaRealizado": 2,
                                  "metaTotal": 5,
                                  "unidade": "horas"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nome").value("Meta A atualizada"));

        mockMvc.perform(asAWrite(put("/api/metas/{id}", dadosB.goal().getId()))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "nome": "Tentativa de alteração por A",
                                  "jaRealizado": 5,
                                  "metaTotal": 5,
                                  "unidade": "horas"
                                }
                                """))
                .andExpect(status().isForbidden());
        mockMvc.perform(asAWrite(delete("/api/metas/{id}", dadosB.goal().getId())))
                .andExpect(status().isForbidden());

        entityManager.flush();
        entityManager.clear();
        assertEquals("Meta A atualizada",
                metaRepository.findById(dadosA.goal().getId()).orElseThrow().getNome());
        assertUserBDataUnchanged();
    }

    @Test
    void deniesUserAEditingTogglingOrDeletingUserBHabit() throws Exception {
        mockMvc.perform(asAWrite(put("/api/habitos/{id}", dadosB.habit().getId()))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"nome": "Tentativa de alteração por A", "frequencia": "Semanal"}
                                """))
                .andExpect(status().isForbidden());
        mockMvc.perform(asAWrite(put("/api/habitos/{id}/toggle", dadosB.habit().getId()))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"data\":\"" + HABIT_DATE + "\"}"))
                .andExpect(status().isForbidden());
        mockMvc.perform(asAWrite(delete("/api/habitos/{id}", dadosB.habit().getId())))
                .andExpect(status().isForbidden());

        assertUserBDataUnchanged();
    }

    @Test
    void deniesUserAEditingOrDeletingUserBDiscipline() throws Exception {
        mockMvc.perform(asAWrite(put("/api/disciplinas/{id}", dadosB.discipline().getId()))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nome\":\"Tentativa de alteração por A\"}"))
                .andExpect(status().isForbidden());
        mockMvc.perform(asAWrite(delete("/api/disciplinas/{id}", dadosB.discipline().getId())))
                .andExpect(status().isForbidden());

        assertUserBDataUnchanged();
    }

    @Test
    void deniesUserADeletingUserBStudyRecord() throws Exception {
        mockMvc.perform(asAWrite(delete("/api/registros/{id}", dadosB.study().getId())))
                .andExpect(status().isForbidden());

        assertUserBDataUnchanged();
    }

    @Test
    void deniesUserAEditingPinningOrDeletingUserBNote() throws Exception {
        mockMvc.perform(asAWrite(put("/api/anotacoes/{id}", dadosB.note().getId()))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "titulo": "Tentativa de alteração por A",
                                  "conteudo": "Conteúdo enviado por A"
                                }
                                """))
                .andExpect(status().isForbidden());
        mockMvc.perform(asAWrite(patch("/api/anotacoes/{id}/fixar", dadosB.note().getId())))
                .andExpect(status().isForbidden());
        mockMvc.perform(asAWrite(delete("/api/anotacoes/{id}", dadosB.note().getId())))
                .andExpect(status().isForbidden());

        assertUserBDataUnchanged();
    }

    @Test
    void deniesUserAChangingOrDeletingUserBAccount() throws Exception {
        mockMvc.perform(asAWrite(put("/api/usuarios/{id}", usuarioB.getId()))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nome\":\"Tentativa de alteração por A\"}"))
                .andExpect(status().isForbidden());
        mockMvc.perform(asAWrite(put("/api/usuarios/{id}/senha", usuarioB.getId()))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"senhaAtual":"senha-de-teste-B","novaSenha":"senha-alterada"}
                                """))
                .andExpect(status().isForbidden());
        mockMvc.perform(asAWrite(delete("/api/usuarios/{id}", usuarioB.getId())))
                .andExpect(status().isForbidden());
        mockMvc.perform(asAWrite(put(
                        "/api/autenticacao/completar-onboarding/{id}", usuarioB.getId())))
                .andExpect(status().isForbidden());

        assertUserBDataUnchanged();
    }

    private void assertH2Isolado() throws SQLException {
        try (Connection connection = dataSource.getConnection()) {
            assertTrue(
                    connection.getMetaData().getURL().startsWith("jdbc:h2:mem:study_journal_rnf02"),
                    "Os testes RNF02 devem usar exclusivamente o banco H2 em memória."
            );
        }
    }

    private User salvarUsuario(String nome, String email, String senha) {
        User user = new User();
        user.setNome(nome);
        user.setEmail(email);
        user.setSenha(passwordEncoder.encode(senha));
        user.setObjetivo("Estudar com privacidade");
        user.setOnboardingComplete(false);
        return userRepository.saveAndFlush(user);
    }

    private OwnedData salvarDadosDoUsuario(User owner, String suffix) {
        Meta goal = metaRepository.saveAndFlush(
                new Meta("Meta " + suffix, 1, 5, "horas", null, owner));

        Habito habit = habitoRepository.saveAndFlush(
                new Habito("Hábito " + suffix, "Diária", owner.getId()));
        RegistroHabito habitRecord = registroHabitoRepository.saveAndFlush(
                new RegistroHabito(HABIT_DATE, habit));

        Disciplina discipline = new Disciplina();
        discipline.setNome("Disciplina " + suffix);
        discipline.setUsuario(owner);
        discipline = disciplinaRepository.saveAndFlush(discipline);

        RegistroEstudo study = new RegistroEstudo();
        study.setUsuario(owner);
        study.setDisciplina(discipline);
        study.setData(HABIT_DATE);
        study.setTempoEstudado(3600L);
        study.setDificuldade("Média");
        study = registroEstudoRepository.saveAndFlush(study);

        Anotacao note = new Anotacao();
        note.setUser(owner);
        note.setTitulo("Anotação " + suffix);
        note.setConteudo("Conteúdo reservado " + suffix);
        note = anotacaoRepository.saveAndFlush(note);

        return new OwnedData(goal, habit, habitRecord, discipline, study, note);
    }

    private AuthenticatedSession autenticar(User user, String senha) throws Exception {
        MvcResult csrfResult = mockMvc.perform(get("/api/autenticacao/csrf"))
                .andExpect(status().isOk())
                .andReturn();
        String csrfBody = csrfResult.getResponse().getContentAsString();
        Matcher tokenMatcher = Pattern.compile("\"token\":\"([^\"]+)\"").matcher(csrfBody);
        assertTrue(tokenMatcher.find(), "A resposta de CSRF deve conter um token.");

        MockHttpSession csrfSession = (MockHttpSession) csrfResult.getRequest().getSession(false);
        assertNotNull(csrfSession);
        String csrfToken = tokenMatcher.group(1);

        MvcResult loginResult = mockMvc.perform(post("/api/autenticacao/login")
                        .session(csrfSession)
                        .header("X-CSRF-TOKEN", csrfToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + user.getEmail() + "\",\"senha\":\"" + senha + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(user.getId()))
                .andReturn();

        MockHttpSession authenticatedSession =
                (MockHttpSession) loginResult.getRequest().getSession(false);
        assertNotNull(authenticatedSession);
        return new AuthenticatedSession(authenticatedSession, csrfToken);
    }

    private void assertOwnCollections(
            AuthenticatedSession session,
            User owner,
            OwnedData records,
            String suffix) throws Exception {
        mockMvc.perform(get("/api/metas/usuario/{id}", owner.getId()).session(session.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(records.goal().getId()))
                .andExpect(jsonPath("$[0].nome").value("Meta " + suffix));
        mockMvc.perform(get("/api/habitos/usuario/{id}", owner.getId()).session(session.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(records.habit().getId()))
                .andExpect(jsonPath("$[0].nome").value("Hábito " + suffix));
        mockMvc.perform(get("/api/disciplinas/usuario/{id}", owner.getId()).session(session.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(records.discipline().getId()))
                .andExpect(jsonPath("$[0].nome").value("Disciplina " + suffix));
        mockMvc.perform(get("/api/registros/usuario/{id}", owner.getId()).session(session.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(records.study().getId()))
                .andExpect(jsonPath("$[0].usuarioId").value(owner.getId()));
        mockMvc.perform(get("/api/anotacoes/usuario/{id}", owner.getId()).session(session.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(records.note().getId()))
                .andExpect(jsonPath("$[0].titulo").value("Anotação " + suffix));
    }

    private MockHttpServletRequestBuilder asA(MockHttpServletRequestBuilder request) {
        return request.session(sessaoA.session());
    }

    private MockHttpServletRequestBuilder asAWrite(MockHttpServletRequestBuilder request) {
        return request.session(sessaoA.session())
                .header("X-CSRF-TOKEN", sessaoA.csrfToken());
    }

    private void assertUserBDataUnchanged() {
        entityManager.flush();
        entityManager.clear();

        Meta goal = metaRepository.findById(dadosB.goal().getId()).orElseThrow();
        assertEquals("Meta B", goal.getNome());
        assertEquals(1, goal.getJaRealizado());

        Habito habit = habitoRepository.findById(dadosB.habit().getId()).orElseThrow();
        assertEquals("Hábito B", habit.getNome());
        assertEquals("Diária", habit.getFrequencia());
        RegistroHabito habitRecord = registroHabitoRepository
                .findById(dadosB.habitRecord().getId()).orElseThrow();
        assertEquals(HABIT_DATE, habitRecord.getData());

        Disciplina discipline = disciplinaRepository
                .findById(dadosB.discipline().getId()).orElseThrow();
        assertEquals("Disciplina B", discipline.getNome());

        RegistroEstudo study = registroEstudoRepository
                .findById(dadosB.study().getId()).orElseThrow();
        assertEquals(3600L, study.getTempoEstudado());
        assertEquals("Média", study.getDificuldade());

        Anotacao note = anotacaoRepository.findById(dadosB.note().getId()).orElseThrow();
        assertEquals("Anotação B", note.getTitulo());
        assertEquals("Conteúdo reservado B", note.getConteudo());
        assertEquals(false, note.isFixada());

        User persistedUserB = userRepository.findById(usuarioB.getId()).orElseThrow();
        assertEquals("Usuário B", persistedUserB.getNome());
        assertEquals("rnf02-b@example.test", persistedUserB.getEmail());
        assertEquals(senhaHashB, persistedUserB.getSenha());
    }

    private record AuthenticatedSession(MockHttpSession session, String csrfToken) {
    }

    private record OwnedData(
            Meta goal,
            Habito habit,
            RegistroHabito habitRecord,
            Disciplina discipline,
            RegistroEstudo study,
            Anotacao note) {
    }
}
