package com.tcc.produtividade.security;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;

import com.tcc.produtividade.controller.AnotacaoController;
import com.tcc.produtividade.models.Anotacao;
import com.tcc.produtividade.models.User;
import com.tcc.produtividade.repositories.UserRepository;
import com.tcc.produtividade.services.AnotacaoService;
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

@WebMvcTest(controllers = AnotacaoController.class)
@Import(com.tcc.produtividade.config.SecurityConfig.class)
class AnotacaoControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private AnotacaoService anotacaoService;

    @MockitoBean
    private UserRepository userRepository;

    @Test
    void createsNoteWithTitleAndFormattedContent() throws Exception {
        User usuario = new User();
        usuario.setId(7L);
        Anotacao anotacao = new Anotacao();
        anotacao.setId(4L);
        anotacao.setTitulo("Resumo de Java");
        anotacao.setConteudo("<h2>Classes</h2><p>Objetos</p>");
        anotacao.setUser(usuario);
        when(anotacaoService.salvar(any(Anotacao.class), eq(7L))).thenReturn(anotacao);

        mockMvc.perform(post("/api/anotacoes/usuario/7")
                        .with(authentication(LongPrincipal.authentication(7L)))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "titulo": "Resumo de Java",
                                  "conteudo": "<h2>Classes</h2><p>Objetos</p>"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(4))
                .andExpect(jsonPath("$.titulo").value("Resumo de Java"))
                .andExpect(jsonPath("$.conteudo").value("<h2>Classes</h2><p>Objetos</p>"))
                .andExpect(jsonPath("$.fixada").value(false));
    }

    @Test
    void listsOwnedNotesAndReturnsEmptyArrayWhenNoneExist() throws Exception {
        Anotacao maisRecente = new Anotacao();
        maisRecente.setId(12L);
        maisRecente.setTitulo("Resumo recente");
        maisRecente.setConteudo("<p>Conteúdo recente</p>");
        Anotacao anterior = new Anotacao();
        anterior.setId(10L);
        anterior.setTitulo("Resumo anterior");
        anterior.setConteudo("<p>Conteúdo anterior</p>");
        when(anotacaoService.listarTodasDoUsuario(7L))
                .thenReturn(List.of(maisRecente, anterior));
        when(anotacaoService.listarTodasDoUsuario(8L)).thenReturn(List.of());

        mockMvc.perform(get("/api/anotacoes/usuario/7")
                        .with(authentication(LongPrincipal.authentication(7L))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(12))
                .andExpect(jsonPath("$[0].titulo").value("Resumo recente"))
                .andExpect(jsonPath("$[0].conteudo").value("<p>Conteúdo recente</p>"))
                .andExpect(jsonPath("$[1].id").value(10));

        mockMvc.perform(get("/api/anotacoes/usuario/8")
                        .with(authentication(LongPrincipal.authentication(8L))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }

    @Test
    void blocksCreatingOrListingNotesForAnotherUser() throws Exception {
        mockMvc.perform(post("/api/anotacoes/usuario/8")
                        .with(authentication(LongPrincipal.authentication(7L)))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "titulo": "Nota alheia",
                                  "conteudo": "<p>Texto</p>"
                                }
                                """))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/anotacoes/usuario/8")
                        .with(authentication(LongPrincipal.authentication(7L))))
                .andExpect(status().isForbidden());

        verify(anotacaoService, never()).salvar(any(Anotacao.class), eq(7L));
        verify(anotacaoService, never()).listarTodasDoUsuario(8L);
    }

    @Test
    void updatesOwnNoteTitleAndContent() throws Exception {
        Anotacao atualizada = new Anotacao();
        atualizada.setId(4L);
        atualizada.setTitulo("Resumo atualizado");
        atualizada.setConteudo("<p>Conteúdo revisado</p>");
        when(anotacaoService.atualizar(eq(4L), any(Anotacao.class), eq(7L)))
                .thenReturn(atualizada);

        mockMvc.perform(put("/api/anotacoes/4")
                        .with(authentication(LongPrincipal.authentication(7L)))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "titulo": "Resumo atualizado",
                                  "conteudo": "<p>Conteúdo revisado</p>"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.titulo").value("Resumo atualizado"))
                .andExpect(jsonPath("$.conteudo").value("<p>Conteúdo revisado</p>"));
    }

    @Test
    void fixesAndUnfixesOwnNote() throws Exception {
        Anotacao fixada = new Anotacao();
        fixada.setId(4L);
        fixada.setTitulo("Resumo");
        fixada.setConteudo("<p>Texto</p>");
        fixada.setFixada(true);
        Anotacao desfixada = new Anotacao();
        desfixada.setId(4L);
        desfixada.setTitulo("Resumo");
        desfixada.setConteudo("<p>Texto</p>");
        desfixada.setFixada(false);
        when(anotacaoService.toggleFixar(4L, 7L)).thenReturn(fixada, desfixada);

        mockMvc.perform(patch("/api/anotacoes/4/fixar")
                        .with(authentication(LongPrincipal.authentication(7L)))
                        .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fixada").value(true));

        mockMvc.perform(patch("/api/anotacoes/4/fixar")
                        .with(authentication(LongPrincipal.authentication(7L)))
                        .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fixada").value(false));

        verify(anotacaoService, org.mockito.Mockito.times(2)).toggleFixar(4L, 7L);
    }

    @Test
    void deletesOwnNoteAndReturnsForbiddenForAnotherUsersNote() throws Exception {
        mockMvc.perform(delete("/api/anotacoes/4")
                        .with(authentication(LongPrincipal.authentication(7L)))
                        .with(csrf()))
                .andExpect(status().isNoContent());
        verify(anotacaoService).excluir(4L, 7L);

        org.mockito.Mockito.doThrow(new AccessDeniedException("Acesso negado."))
                .when(anotacaoService).excluir(5L, 7L);

        mockMvc.perform(delete("/api/anotacoes/5")
                        .with(authentication(LongPrincipal.authentication(7L)))
                        .with(csrf()))
                .andExpect(status().isForbidden());
    }

    @Test
    void blocksEditingOrPinningAnotherUsersNote() throws Exception {
        when(anotacaoService.atualizar(eq(5L), any(Anotacao.class), eq(7L)))
                .thenThrow(new AccessDeniedException("Acesso negado."));
        when(anotacaoService.toggleFixar(5L, 7L))
                .thenThrow(new AccessDeniedException("Acesso negado."));

        mockMvc.perform(put("/api/anotacoes/5")
                        .with(authentication(LongPrincipal.authentication(7L)))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "titulo": "Nota alheia",
                                  "conteudo": "<p>Alteração</p>"
                                }
                                """))
                .andExpect(status().isForbidden());

        mockMvc.perform(patch("/api/anotacoes/5/fixar")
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
