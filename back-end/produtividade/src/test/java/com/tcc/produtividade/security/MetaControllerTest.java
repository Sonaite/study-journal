package com.tcc.produtividade.security;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.nullable;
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

import com.tcc.produtividade.controller.MetaController;
import com.tcc.produtividade.models.Meta;
import com.tcc.produtividade.models.User;
import com.tcc.produtividade.repositories.UserRepository;
import com.tcc.produtividade.services.MetaService;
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

@WebMvcTest(controllers = MetaController.class)
@Import(com.tcc.produtividade.config.SecurityConfig.class)
class MetaControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private MetaService metaService;

    @MockitoBean
    private UserRepository userRepository;

    @Test
    void createsGoalForAuthenticatedOwner() throws Exception {
        User usuario = new User();
        usuario.setId(7L);
        Meta meta = new Meta(
                "Estudar Java",
                2,
                10,
                "horas",
                LocalDate.of(2026, 12, 31),
                usuario);
        meta.setId(3L);
        when(metaService.criarMeta(
                "Estudar Java",
                2,
                10,
                "horas",
                LocalDate.of(2026, 12, 31),
                7L)).thenReturn(meta);

        mockMvc.perform(post("/api/metas")
                        .with(authentication(LongPrincipal.authentication(7L)))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "nome": "Estudar Java",
                                  "jaRealizado": 2,
                                  "metaTotal": 10,
                                  "unidade": "horas",
                                  "prazoFinal": "2026-12-31",
                                  "concluida": true,
                                  "usuarioId": 7
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(3))
                .andExpect(jsonPath("$.nome").value("Estudar Java"))
                .andExpect(jsonPath("$.jaRealizado").value(2))
                .andExpect(jsonPath("$.metaTotal").value(10))
                .andExpect(jsonPath("$.concluida").value(false));
    }

    @Test
    void rejectsZeroOrNegativeMetaTotalOnCreationAndEditing() throws Exception {
        when(metaService.criarMeta(
                eq("Meta inválida"), anyInt(), eq(0), anyString(),
                nullable(LocalDate.class), eq(7L)))
                .thenThrow(new IllegalArgumentException(
                        "O total da meta deve ser maior que zero."));

        mockMvc.perform(post("/api/metas")
                        .with(authentication(LongPrincipal.authentication(7L)))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "nome": "Meta inválida",
                                  "jaRealizado": 0,
                                  "metaTotal": 0,
                                  "unidade": "horas",
                                  "usuarioId": 7
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(content().string(
                        "O total da meta deve ser maior que zero."));

        when(metaService.editarMeta(eq(3L), any(Meta.class), eq(7L)))
                .thenThrow(new IllegalArgumentException(
                        "O total da meta deve ser maior que zero."));

        mockMvc.perform(put("/api/metas/3")
                        .with(authentication(LongPrincipal.authentication(7L)))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "nome": "Meta inválida",
                                  "jaRealizado": 0,
                                  "metaTotal": -5,
                                  "unidade": "horas"
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(content().string(
                        "O total da meta deve ser maior que zero."));
    }

    @Test
    void rejectsGoalCreationForAnotherUserAndRejectsListForAnotherUser() throws Exception {
        mockMvc.perform(post("/api/metas")
                        .with(authentication(LongPrincipal.authentication(7L)))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "nome": "Meta alheia",
                                  "jaRealizado": 0,
                                  "metaTotal": 10,
                                  "unidade": "horas",
                                  "usuarioId": 8
                                }
                                """))
                .andExpect(status().isForbidden());

        verify(metaService, never()).criarMeta(
                anyString(),
                anyInt(),
                anyInt(),
                anyString(),
                nullable(LocalDate.class),
                anyLong());

        mockMvc.perform(get("/api/metas/usuario/8")
                        .with(authentication(LongPrincipal.authentication(7L))))
                .andExpect(status().isForbidden());

        verify(metaService, never()).listarMetasPorUsuario(8L);
    }

    @Test
    void listsGoalsAndUpdatesProgressForOwnGoal() throws Exception {
        User usuario = new User();
        usuario.setId(7L);
        Meta meta = new Meta("Estudar Java", 10, 10, "horas", null, usuario);
        meta.setId(3L);
        when(metaService.listarMetasPorUsuario(7L)).thenReturn(List.of(meta));

        mockMvc.perform(get("/api/metas/usuario/7")
                        .with(authentication(LongPrincipal.authentication(7L))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(3))
                .andExpect(jsonPath("$[0].concluida").value(true));

        when(metaService.editarMeta(eq(3L), any(Meta.class), eq(7L))).thenReturn(meta);

        mockMvc.perform(put("/api/metas/3")
                        .with(authentication(LongPrincipal.authentication(7L)))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "nome": "Estudar Java",
                                  "jaRealizado": 10,
                                  "metaTotal": 10,
                                  "unidade": "horas",
                                  "prazoFinal": "2026-12-31"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(3))
                .andExpect(jsonPath("$.concluida").value(true));
    }

    @Test
    void rejectsEditingOrDeletingAnotherUsersGoal() throws Exception {
        when(metaService.editarMeta(eq(4L), any(Meta.class), eq(7L)))
                .thenThrow(new AccessDeniedException("Acesso negado."));

        mockMvc.perform(put("/api/metas/4")
                        .with(authentication(LongPrincipal.authentication(7L)))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "nome": "Meta alheia",
                                  "jaRealizado": 5,
                                  "metaTotal": 10,
                                  "unidade": "horas"
                                }
                                """))
                .andExpect(status().isForbidden());

        org.mockito.Mockito.doThrow(new AccessDeniedException("Acesso negado."))
                .when(metaService).excluirMeta(4L, 7L);

        mockMvc.perform(delete("/api/metas/4")
                        .with(authentication(LongPrincipal.authentication(7L)))
                        .with(csrf()))
                .andExpect(status().isForbidden());
    }

    @Test
    void deletesOwnGoal() throws Exception {
        mockMvc.perform(delete("/api/metas/3")
                        .with(authentication(LongPrincipal.authentication(7L)))
                        .with(csrf()))
                .andExpect(status().isNoContent());

        verify(metaService).excluirMeta(3L, 7L);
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
