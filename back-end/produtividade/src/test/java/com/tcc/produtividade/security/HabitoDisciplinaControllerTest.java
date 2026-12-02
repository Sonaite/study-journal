package com.tcc.produtividade.security;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.LocalDate;
import java.util.List;

import com.tcc.produtividade.controller.DisciplinaController;
import com.tcc.produtividade.controller.HabitoController;
import com.tcc.produtividade.models.Disciplina;
import com.tcc.produtividade.models.Habito;
import com.tcc.produtividade.models.User;
import com.tcc.produtividade.repositories.UserRepository;
import com.tcc.produtividade.services.DisciplinaService;
import com.tcc.produtividade.services.HabitoService;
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

@WebMvcTest(controllers = {HabitoController.class, DisciplinaController.class})
@Import(com.tcc.produtividade.config.SecurityConfig.class)
class HabitoDisciplinaControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private HabitoService habitoService;

    @MockitoBean
    private DisciplinaService disciplinaService;

    @MockitoBean
    private UserRepository userRepository;

    @Test
    void createsAndListsHabitsForAuthenticatedOwner() throws Exception {
        Habito habito = new Habito("Leitura", "Diário", 7L);
        habito.setId(3L);
        when(habitoService.criarHabito("Leitura", "Diário", 7L)).thenReturn(habito);
        when(habitoService.listarHabitosPorUsuario(7L)).thenReturn(List.of(habito));

        mockMvc.perform(post("/api/habitos")
                        .with(authentication(LongPrincipal.authentication(7L)))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "nome": "Leitura",
                                  "frequencia": "Diário",
                                  "usuarioId": 7
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(3))
                .andExpect(jsonPath("$.nome").value("Leitura"))
                .andExpect(jsonPath("$.frequencia").value("Diário"))
                .andExpect(jsonPath("$.usuarioId").value(7));

        mockMvc.perform(get("/api/habitos/usuario/7")
                        .with(authentication(LongPrincipal.authentication(7L))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(3))
                .andExpect(jsonPath("$[0].nome").value("Leitura"));
    }

    @Test
    void editsTogglesAndDeletesOwnHabit() throws Exception {
        Habito atualizado = new Habito("Estudar", "Semanal", 7L);
        atualizado.setId(3L);
        when(habitoService.editarHabito(3L, "Estudar", "Semanal", 7L)).thenReturn(atualizado);

        mockMvc.perform(put("/api/habitos/3")
                        .with(authentication(LongPrincipal.authentication(7L)))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "nome": "Estudar",
                                  "frequencia": "Semanal"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nome").value("Estudar"))
                .andExpect(jsonPath("$.frequencia").value("Semanal"));

        mockMvc.perform(put("/api/habitos/3/toggle")
                        .with(authentication(LongPrincipal.authentication(7L)))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"data\":\"2026-11-22\"}"))
                .andExpect(status().isOk());
        verify(habitoService).alternarDiaHabito(3L, LocalDate.of(2026, 11, 22), 7L);

        mockMvc.perform(delete("/api/habitos/3")
                        .with(authentication(LongPrincipal.authentication(7L)))
                        .with(csrf()))
                .andExpect(status().isNoContent());
        verify(habitoService).excluirHabito(3L, 7L);
    }

    @Test
    void rejectsInvalidFrequencyOnCreationAndEditing() throws Exception {
        when(habitoService.criarHabito("Leitura", "Mensal", 7L))
                .thenThrow(new IllegalArgumentException(
                        "Frequência inválida. Use: Diário ou Semanal."));
        when(habitoService.editarHabito(3L, "Estudar", "Diária", 7L))
                .thenThrow(new IllegalArgumentException(
                        "Frequência inválida. Use: Diário ou Semanal."));

        mockMvc.perform(post("/api/habitos")
                        .with(authentication(LongPrincipal.authentication(7L)))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "nome": "Leitura",
                                  "frequencia": "Mensal",
                                  "usuarioId": 7
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(content().string(
                        "Frequência inválida. Use: Diário ou Semanal."));

        mockMvc.perform(put("/api/habitos/3")
                        .with(authentication(LongPrincipal.authentication(7L)))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nome\":\"Estudar\",\"frequencia\":\"Diária\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(content().string(
                        "Frequência inválida. Use: Diário ou Semanal."));
    }

    @Test
    void rejectsHabitCreationAndListingForAnotherUser() throws Exception {
        mockMvc.perform(post("/api/habitos")
                        .with(authentication(LongPrincipal.authentication(7L)))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "nome": "Corrida",
                                  "frequencia": "Diário",
                                  "usuarioId": 8
                                }
                                """))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/habitos/usuario/8")
                        .with(authentication(LongPrincipal.authentication(7L))))
                .andExpect(status().isForbidden());

        verify(habitoService, never()).criarHabito(any(), any(), any());
        verify(habitoService, never()).listarHabitosPorUsuario(8L);
    }

    @Test
    void returnsForbiddenWhenChangingAnotherUsersHabit() throws Exception {
        when(habitoService.editarHabito(3L, "Corrida", "Diário", 7L))
                .thenThrow(new AccessDeniedException("Acesso negado."));
        org.mockito.Mockito.doThrow(new AccessDeniedException("Acesso negado."))
                .when(habitoService).alternarDiaHabito(3L, LocalDate.of(2026, 11, 22), 7L);
        org.mockito.Mockito.doThrow(new AccessDeniedException("Acesso negado."))
                .when(habitoService).excluirHabito(3L, 7L);

        mockMvc.perform(put("/api/habitos/3")
                        .with(authentication(LongPrincipal.authentication(7L)))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nome\":\"Corrida\",\"frequencia\":\"Diário\"}"))
                .andExpect(status().isForbidden());

        mockMvc.perform(put("/api/habitos/3/toggle")
                        .with(authentication(LongPrincipal.authentication(7L)))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"data\":\"2026-11-22\"}"))
                .andExpect(status().isForbidden());

        mockMvc.perform(delete("/api/habitos/3")
                        .with(authentication(LongPrincipal.authentication(7L)))
                        .with(csrf()))
                .andExpect(status().isForbidden());
    }

    @Test
    void createsAndListsDisciplinesForAuthenticatedOwner() throws Exception {
        User usuario = new User();
        usuario.setId(7L);
        Disciplina disciplina = new Disciplina();
        disciplina.setId(4L);
        disciplina.setNome("Física");
        disciplina.setUsuario(usuario);
        when(disciplinaService.criarDisciplina("Física", 7L)).thenReturn(disciplina);
        when(disciplinaService.listarPorUsuario(7L)).thenReturn(List.of(disciplina));

        mockMvc.perform(post("/api/disciplinas")
                        .with(authentication(LongPrincipal.authentication(7L)))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "nome": "Física",
                                  "usuarioId": 7
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(4))
                .andExpect(jsonPath("$.nome").value("Física"))
                .andExpect(jsonPath("$.usuarioId").value(7));

        mockMvc.perform(get("/api/disciplinas/usuario/7")
                        .with(authentication(LongPrincipal.authentication(7L))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(4))
                .andExpect(jsonPath("$[0].nome").value("Física"));
    }

    @Test
    void editsAndDeletesOwnDiscipline() throws Exception {
        User usuario = new User();
        usuario.setId(7L);
        Disciplina atualizada = new Disciplina();
        atualizada.setId(4L);
        atualizada.setNome("Matemática");
        atualizada.setUsuario(usuario);
        when(disciplinaService.editarDisciplina(4L, "Matemática", 7L)).thenReturn(atualizada);

        mockMvc.perform(put("/api/disciplinas/4")
                        .with(authentication(LongPrincipal.authentication(7L)))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nome\":\"Matemática\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nome").value("Matemática"));

        mockMvc.perform(delete("/api/disciplinas/4")
                        .with(authentication(LongPrincipal.authentication(7L)))
                        .with(csrf()))
                .andExpect(status().isNoContent());
        verify(disciplinaService).excluirPorId(4L, 7L);
    }

    @Test
    void rejectsDisciplineCreationAndListingForAnotherUser() throws Exception {
        mockMvc.perform(post("/api/disciplinas")
                        .with(authentication(LongPrincipal.authentication(7L)))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "nome": "Física",
                                  "usuarioId": 8
                                }
                                """))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/disciplinas/usuario/8")
                        .with(authentication(LongPrincipal.authentication(7L))))
                .andExpect(status().isForbidden());

        verify(disciplinaService, never()).criarDisciplina(any(), any());
        verify(disciplinaService, never()).listarPorUsuario(8L);
    }

    @Test
    void returnsForbiddenWhenChangingAnotherUsersDiscipline() throws Exception {
        when(disciplinaService.editarDisciplina(4L, "Física", 7L))
                .thenThrow(new AccessDeniedException("Acesso negado."));
        org.mockito.Mockito.doThrow(new AccessDeniedException("Acesso negado."))
                .when(disciplinaService).excluirPorId(4L, 7L);

        mockMvc.perform(put("/api/disciplinas/4")
                        .with(authentication(LongPrincipal.authentication(7L)))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nome\":\"Física\"}"))
                .andExpect(status().isForbidden());

        mockMvc.perform(delete("/api/disciplinas/4")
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
