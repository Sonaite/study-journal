package com.tcc.produtividade.security;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.Map;

import com.tcc.produtividade.controller.RegistroEstudoController;
import com.tcc.produtividade.models.Disciplina;
import com.tcc.produtividade.models.RegistroEstudo;
import com.tcc.produtividade.models.User;
import com.tcc.produtividade.repositories.UserRepository;
import com.tcc.produtividade.services.RegistroEstudoService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(controllers = RegistroEstudoController.class)
@Import(com.tcc.produtividade.config.SecurityConfig.class)
class RegistroEstudoControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private RegistroEstudoController registroEstudoController;

    @MockitoBean
    private RegistroEstudoService registroEstudoService;

    @MockitoBean
    private UserRepository userRepository;

    @Test
    void createsStudyRecordThroughApiWithDateDurationDifficultyAndOwnerIds() throws Exception {
        User usuario = new User();
        usuario.setId(7L);
        Disciplina disciplina = new Disciplina();
        disciplina.setId(4L);
        disciplina.setNome("Física");
        disciplina.setUsuario(usuario);

        when(registroEstudoService.criarRegistro(
                any(RegistroEstudo.class),
                eq(4L),
                eq(7L))).thenAnswer(invocation -> {
                    RegistroEstudo registro = invocation.getArgument(0);
                    registro.setId(12L);
                    registro.setDisciplina(disciplina);
                    registro.setUsuario(usuario);
                    return registro;
                });

        mockMvc.perform(post("/api/registros")
                        .with(authentication(LongPrincipal.authentication(7L)))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "disciplinaId": 4,
                                  "usuarioId": 7,
                                  "data": "2026-11-22",
                                  "tempoEstudado": 5400,
                                  "dificuldade": "Fácil"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(12))
                .andExpect(jsonPath("$.data").value("2026-11-22"))
                .andExpect(jsonPath("$.tempoEstudado").value(5400))
                .andExpect(jsonPath("$.dificuldade").value("Fácil"))
                .andExpect(jsonPath("$.usuarioId").value(7))
                .andExpect(jsonPath("$.disciplinaNome").value("Física"));

        org.mockito.ArgumentCaptor<RegistroEstudo> registroCaptor =
                org.mockito.ArgumentCaptor.forClass(RegistroEstudo.class);
        verify(registroEstudoService).criarRegistro(registroCaptor.capture(), eq(4L), eq(7L));
        assertEquals(LocalDate.of(2026, 11, 22), registroCaptor.getValue().getData());
        assertEquals(5400L, registroCaptor.getValue().getTempoEstudado());
        assertEquals("Fácil", registroCaptor.getValue().getDificuldade());
    }

    @Test
    void acceptsAllSupportedDifficultiesAndAnAbsentDifficulty() throws Exception {
        when(registroEstudoService.criarRegistro(
                any(RegistroEstudo.class),
                eq(4L),
                eq(7L))).thenAnswer(invocation -> invocation.getArgument(0));

        for (String dificuldade : List.of("Fácil", "Normal", "Difícil")) {
            mockMvc.perform(post("/api/registros")
                            .with(authentication(LongPrincipal.authentication(7L)))
                            .with(csrf())
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("""
                                    {
                                      "disciplinaId": 4,
                                      "usuarioId": 7,
                                      "data": "2026-11-22",
                                      "tempoEstudado": 5400,
                                      "dificuldade": "%s"
                                    }
                                    """.formatted(dificuldade)))
                    .andExpect(status().isCreated());
        }

        mockMvc.perform(post("/api/registros")
                        .with(authentication(LongPrincipal.authentication(7L)))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "disciplinaId": 4,
                                  "usuarioId": 7,
                                  "data": "2026-11-22",
                                  "tempoEstudado": 5400
                                }
                                """))
                .andExpect(status().isCreated());
    }

    @Test
    void rejectsInvalidDifficultyWithBadRequest() throws Exception {
        mockMvc.perform(post("/api/registros")
                        .with(authentication(LongPrincipal.authentication(7L)))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "disciplinaId": 4,
                                  "usuarioId": 7,
                                  "data": "2026-11-22",
                                  "tempoEstudado": 5400,
                                  "dificuldade": "Muito difícil"
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(content().string(
                        "Dificuldade inválida. Use: Fácil, Normal ou Difícil."));

        verify(registroEstudoService, never()).criarRegistro(
                any(RegistroEstudo.class),
                any(),
                any());
    }

    @Test
    void rejectsPayloadThatNamesAnotherUser() throws Exception {
        mockMvc.perform(post("/api/registros")
                        .with(authentication(LongPrincipal.authentication(7L)))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "disciplinaId": 4,
                                  "usuarioId": 8,
                                  "data": "2026-11-22",
                                  "tempoEstudado": 5400
                                }
                                """))
                .andExpect(status().isForbidden());

        verify(registroEstudoService, never()).criarRegistro(
                any(RegistroEstudo.class),
                eq(4L),
                eq(7L));
    }

    @Test
    void rejectsMissingRequiredIdsAndMalformedDateBeforeCallingService() {
        assertThrows(IllegalArgumentException.class,
                () -> registroEstudoController.salvarRegistro(
                        Map.of("data", "2026-11-22", "tempoEstudado", "5400"),
                        7L));

        assertThrows(DateTimeParseException.class,
                () -> registroEstudoController.salvarRegistro(
                        Map.of(
                                "disciplinaId", 4,
                                "usuarioId", 7,
                                "data", "data-inválida",
                                "tempoEstudado", "5400"),
                        7L));

        assertThrows(NumberFormatException.class,
                () -> registroEstudoController.salvarRegistro(
                        Map.of(
                                "disciplinaId", 4,
                                "usuarioId", 7,
                                "data", "2026-11-22",
                                "tempoEstudado", "inválido"),
                        7L));

        verify(registroEstudoService, never()).criarRegistro(
                any(RegistroEstudo.class),
                any(),
                any());
    }

    @Test
    void listsAuthenticatedUsersStudyRecordsWithDisplayFields() throws Exception {
        User usuario = new User();
        usuario.setId(7L);
        Disciplina fisica = new Disciplina();
        fisica.setId(4L);
        fisica.setNome("Física");
        fisica.setUsuario(usuario);
        Disciplina matematica = new Disciplina();
        matematica.setId(5L);
        matematica.setNome("Matemática");
        matematica.setUsuario(usuario);

        RegistroEstudo maisRecente = new RegistroEstudo();
        maisRecente.setId(12L);
        maisRecente.setData(LocalDate.of(2026, 11, 22));
        maisRecente.setTempoEstudado(5400L);
        maisRecente.setDificuldade("Fácil");
        maisRecente.setUsuario(usuario);
        maisRecente.setDisciplina(fisica);

        RegistroEstudo anterior = new RegistroEstudo();
        anterior.setId(10L);
        anterior.setData(LocalDate.of(2026, 11, 20));
        anterior.setTempoEstudado(3600L);
        anterior.setDificuldade("Difícil");
        anterior.setUsuario(usuario);
        anterior.setDisciplina(matematica);

        when(registroEstudoService.listarPorUsuario(7L))
                .thenReturn(List.of(maisRecente, anterior));

        mockMvc.perform(get("/api/registros/usuario/7")
                        .with(authentication(LongPrincipal.authentication(7L))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].id").value(12))
                .andExpect(jsonPath("$[0].disciplinaNome").value("Física"))
                .andExpect(jsonPath("$[0].data").value("2026-11-22"))
                .andExpect(jsonPath("$[0].tempoEstudado").value(5400))
                .andExpect(jsonPath("$[0].dificuldade").value("Fácil"))
                .andExpect(jsonPath("$[1].id").value(10))
                .andExpect(jsonPath("$[1].disciplinaNome").value("Matemática"));

        verify(registroEstudoService).listarPorUsuario(7L);
    }

    @Test
    void returnsEmptyArrayWhenAuthenticatedUserHasNoRecords() throws Exception {
        when(registroEstudoService.listarPorUsuario(7L)).thenReturn(List.of());

        mockMvc.perform(get("/api/registros/usuario/7")
                        .with(authentication(LongPrincipal.authentication(7L))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }

    @Test
    void blocksListingAnotherUsersRecords() throws Exception {
        mockMvc.perform(get("/api/registros/usuario/8")
                        .with(authentication(LongPrincipal.authentication(7L))))
                .andExpect(status().isForbidden());

        verify(registroEstudoService, never()).listarPorUsuario(8L);
    }

    @Test
    void deletesOwnRecordAndReturnsForbiddenForAnotherUsersRecord() throws Exception {
        mockMvc.perform(delete("/api/registros/12")
                        .with(authentication(LongPrincipal.authentication(7L)))
                        .with(csrf()))
                .andExpect(status().isNoContent());
        verify(registroEstudoService).excluirPorId(12L, 7L);

        org.mockito.Mockito.doThrow(new AccessDeniedException("Acesso negado."))
                .when(registroEstudoService).excluirPorId(13L, 7L);

        mockMvc.perform(delete("/api/registros/13")
                        .with(authentication(LongPrincipal.authentication(7L)))
                        .with(csrf()))
                .andExpect(status().isForbidden());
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
