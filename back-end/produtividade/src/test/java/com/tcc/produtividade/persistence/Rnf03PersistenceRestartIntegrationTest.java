package com.tcc.produtividade.persistence;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.nio.file.Path;
import java.sql.Connection;
import java.time.LocalDate;

import com.tcc.produtividade.ProdutividadeApplication;
import com.tcc.produtividade.models.Disciplina;
import com.tcc.produtividade.models.Meta;
import com.tcc.produtividade.models.RegistroEstudo;
import com.tcc.produtividade.models.User;
import com.tcc.produtividade.repositories.DisciplinaRepository;
import com.tcc.produtividade.repositories.MetaRepository;
import com.tcc.produtividade.repositories.RegistroEstudoRepository;
import com.tcc.produtividade.repositories.UserRepository;
import com.tcc.produtividade.services.AuthService;
import com.tcc.produtividade.services.DisciplinaService;
import com.tcc.produtividade.services.MetaService;
import com.tcc.produtividade.services.RegistroEstudoService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.ApplicationContextInitializer;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.core.env.Environment;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.transaction.support.TransactionTemplate;

import javax.sql.DataSource;

class Rnf03PersistenceRestartIntegrationTest {

    private static final String EMAIL = "rnf03-persistencia@example.test";
    private static final String PASSWORD = "senha-sintetica-de-teste";
    private static final LocalDate STUDY_DATE = LocalDate.of(2026, 11, 20);
    private static final LocalDate GOAL_DEADLINE = LocalDate.of(2026, 12, 31);

    @TempDir
    Path temporaryDirectory;

    @Test
    void persistsUserGoalDisciplineAndStudyRecordAcrossApplicationRestart() throws Exception {
        String databaseUrl = createH2FileUrl();
        PersistedIds persistedIds;

        try (ConfigurableApplicationContext firstContext = startApplication(databaseUrl, "update")) {
            assertH2FileDataSource(firstContext, databaseUrl);
            persistedIds = registerAndCommitTestData(firstContext);
            assertNotNull(persistedIds);
            assertFalse(TransactionSynchronizationManager.isActualTransactionActive());
            assertPersistedData(firstContext, persistedIds);
        }

        try (ConfigurableApplicationContext secondContext = startApplication(databaseUrl, "validate")) {
            assertH2FileDataSource(secondContext, databaseUrl);
            assertPersistedData(secondContext, persistedIds);
        }
    }

    private String createH2FileUrl() {
        String databaseFile = temporaryDirectory.resolve("study-journal-rnf03")
                .toAbsolutePath()
                .normalize()
                .toString()
                .replace('\\', '/');
        return "jdbc:h2:file:" + databaseFile
                + ";MODE=MySQL;DATABASE_TO_LOWER=TRUE;DB_CLOSE_ON_EXIT=FALSE";
    }

    private ConfigurableApplicationContext startApplication(String databaseUrl, String ddlAuto) {
        H2FileOnlyInitializer initializer = new H2FileOnlyInitializer(databaseUrl, ddlAuto);
        return new SpringApplicationBuilder(ProdutividadeApplication.class)
                .initializers(initializer)
                .run(
                        "--spring.datasource.url=" + databaseUrl,
                        "--spring.datasource.driver-class-name=org.h2.Driver",
                        "--spring.datasource.username=sa",
                        "--spring.datasource.password=",
                        "--spring.jpa.database-platform=org.hibernate.dialect.H2Dialect",
                        "--spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.H2Dialect",
                        "--spring.jpa.hibernate.ddl-auto=" + ddlAuto,
                        "--spring.jpa.show-sql=false",
                        "--spring.sql.init.mode=never",
                        "--spring.main.web-application-type=servlet",
                        "--server.port=0"
                );
    }

    private PersistedIds registerAndCommitTestData(ConfigurableApplicationContext context) {
        AuthService authService = context.getBean(AuthService.class);
        MetaService metaService = context.getBean(MetaService.class);
        DisciplinaService disciplinaService = context.getBean(DisciplinaService.class);
        RegistroEstudoService estudoService = context.getBean(RegistroEstudoService.class);
        TransactionTemplate transaction = new TransactionTemplate(
                context.getBean(PlatformTransactionManager.class));

        return transaction.execute(status -> {
            User newUser = new User();
            newUser.setNome("Usuário de teste RNF03");
            newUser.setEmail(EMAIL);
            newUser.setSenha(PASSWORD);
            newUser.setObjetivo("Verificar persistência após reinicialização");
            User savedUser = authService.cadastrarUsuario(newUser);

            Meta savedGoal = metaService.criarMeta(
                    "Meta persistente RNF03",
                    2,
                    5,
                    "horas",
                    GOAL_DEADLINE,
                    savedUser.getId());
            Disciplina savedDiscipline = disciplinaService.criarDisciplina(
                    "Biologia RNF03",
                    savedUser.getId());

            RegistroEstudo study = new RegistroEstudo();
            study.setData(STUDY_DATE);
            study.setTempoEstudado(5400L);
            study.setDificuldade("Normal");
            RegistroEstudo savedStudy = estudoService.criarRegistro(
                    study,
                    savedDiscipline.getId(),
                    savedUser.getId());

            return new PersistedIds(
                    savedUser.getId(),
                    savedGoal.getId(),
                    savedDiscipline.getId(),
                    savedStudy.getId());
        });
    }

    private void assertPersistedData(
            ConfigurableApplicationContext context,
            PersistedIds ids) throws Exception {
        User user = context.getBean(UserRepository.class).findById(ids.userId()).orElseThrow();
        assertEquals(EMAIL, user.getEmail());
        assertEquals("Usuário de teste RNF03", user.getNome());

        Meta goal = context.getBean(MetaRepository.class).findById(ids.goalId()).orElseThrow();
        assertEquals("Meta persistente RNF03", goal.getNome());
        assertEquals(2, goal.getJaRealizado());
        assertEquals(5, goal.getMetaTotal());
        assertEquals("horas", goal.getUnidade());
        assertEquals(GOAL_DEADLINE, goal.getPrazoFinal());
        assertEquals(ids.userId(), goal.getUsuarioId());

        Disciplina discipline = context.getBean(DisciplinaRepository.class)
                .findById(ids.disciplineId()).orElseThrow();
        assertEquals("Biologia RNF03", discipline.getNome());
        assertEquals(ids.userId(), discipline.getUsuarioId());

        RegistroEstudo study = context.getBean(RegistroEstudoRepository.class)
                .findById(ids.studyId()).orElseThrow();
        assertEquals(STUDY_DATE, study.getData());
        assertEquals(5400L, study.getTempoEstudado());
        assertEquals("Normal", study.getDificuldade());
        assertEquals(ids.userId(), study.getUsuarioId());
        assertEquals("Biologia RNF03", study.getDisciplinaNome());
    }

    private void assertH2FileDataSource(
            ConfigurableApplicationContext context,
            String expectedUrl) throws Exception {
        DataSource dataSource = context.getBean(DataSource.class);
        assertEquals(expectedUrl, context.getEnvironment().getProperty("spring.datasource.url"));

        try (Connection connection = dataSource.getConnection()) {
            String actualUrl = connection.getMetaData().getURL();
            assertTrue(actualUrl.startsWith("jdbc:h2:file:"));
            assertTrue(actualUrl.contains("study-journal-rnf03"));
        }
    }

    private record PersistedIds(Long userId, Long goalId, Long disciplineId, Long studyId) {
    }

    private static final class H2FileOnlyInitializer
            implements ApplicationContextInitializer<ConfigurableApplicationContext> {

        private final String expectedUrl;
        private final String expectedDdlAuto;

        private H2FileOnlyInitializer(String expectedUrl, String expectedDdlAuto) {
            this.expectedUrl = expectedUrl;
            this.expectedDdlAuto = expectedDdlAuto;
        }

        @Override
        public void initialize(ConfigurableApplicationContext context) {
            Environment environment = context.getEnvironment();
            boolean safeDataSource = expectedUrl.equals(
                    environment.getProperty("spring.datasource.url"))
                    && expectedUrl.startsWith("jdbc:h2:file:")
                    && "org.h2.Driver".equals(
                            environment.getProperty("spring.datasource.driver-class-name"))
                    && "sa".equals(environment.getProperty("spring.datasource.username"))
                    && "".equals(environment.getProperty("spring.datasource.password"));
            boolean safeJpa = "org.hibernate.dialect.H2Dialect".equals(
                    environment.getProperty("spring.jpa.database-platform"))
                    && "org.hibernate.dialect.H2Dialect".equals(
                            environment.getProperty("spring.jpa.properties.hibernate.dialect"))
                    && expectedDdlAuto.equals(
                            environment.getProperty("spring.jpa.hibernate.ddl-auto"));

            if (!safeDataSource || !safeJpa) {
                throw new IllegalStateException(
                        "Inicialização interrompida: configuração não corresponde ao H2 temporário esperado.");
            }
        }
    }
}
