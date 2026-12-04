package com.tcc.produtividade.services;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;

import com.tcc.produtividade.models.Anotacao;
import com.tcc.produtividade.models.User;
import com.tcc.produtividade.repositories.AnotacaoRepository;
import com.tcc.produtividade.repositories.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;

@ExtendWith(MockitoExtension.class)
class AnotacaoServiceTest {

    @Mock
    private AnotacaoRepository anotacaoRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private AnotacaoService anotacaoService;

    @Test
    void savesValidNoteAndAssociatesItWithUser() {
        User usuario = new User();
        usuario.setId(7L);
        Anotacao anotacao = new Anotacao();
        anotacao.setTitulo("Resumo de Java");
        anotacao.setConteudo("<p>Classes e objetos</p>");

        when(userRepository.findById(7L)).thenReturn(Optional.of(usuario));
        when(anotacaoRepository.save(any(Anotacao.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        Anotacao salva = anotacaoService.salvar(anotacao, 7L);

        assertSame(usuario, salva.getUser());
        assertEquals("Resumo de Java", salva.getTitulo());
        assertEquals("<p>Classes e objetos</p>", salva.getConteudo());
        assertFalse(salva.isFixada());
        verify(anotacaoRepository).save(any(Anotacao.class));
    }

    @Test
    void ignoresClientIdAndOwnerWhenCreatingNote() {
        User authenticatedUser = new User();
        authenticatedUser.setId(7L);
        User clientSuppliedUser = new User();
        clientSuppliedUser.setId(8L);
        Anotacao request = new Anotacao();
        request.setId(42L);
        request.setUser(clientSuppliedUser);
        request.setTitulo("Resumo de Java");
        request.setConteudo("<p>Classes e objetos</p>");
        request.setFixada(true);

        when(userRepository.findById(7L)).thenReturn(Optional.of(authenticatedUser));
        when(anotacaoRepository.save(any(Anotacao.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        Anotacao salva = anotacaoService.salvar(request, 7L);

        ArgumentCaptor<Anotacao> captor = ArgumentCaptor.forClass(Anotacao.class);
        verify(anotacaoRepository).save(captor.capture());
        Anotacao persisted = captor.getValue();
        assertNull(persisted.getId());
        assertSame(authenticatedUser, persisted.getUser());
        assertEquals("Resumo de Java", persisted.getTitulo());
        assertEquals("<p>Classes e objetos</p>", persisted.getConteudo());
        assertTrue(persisted.isFixada());
        assertSame(persisted, salva);
    }

    @Test
    void rejectsSavingNoteWhenUserDoesNotExist() {
        Anotacao anotacao = new Anotacao();
        anotacao.setTitulo("Resumo");
        anotacao.setConteudo("<p>Texto</p>");
        when(userRepository.findById(99L)).thenReturn(Optional.empty());

        RuntimeException exception = assertThrows(RuntimeException.class,
                () -> anotacaoService.salvar(anotacao, 99L));

        assertEquals("Usuário não encontrado com o ID: 99", exception.getMessage());
        verify(anotacaoRepository, never()).save(any(Anotacao.class));
    }

    @Test
    void listsNotesForRequestedUserAndReturnsEmptyListWhenNoneExist() {
        Anotacao maisRecente = new Anotacao();
        maisRecente.setId(12L);
        maisRecente.setTitulo("Resumo recente");
        Anotacao anterior = new Anotacao();
        anterior.setId(10L);
        anterior.setTitulo("Resumo anterior");
        when(anotacaoRepository.findByUserIdOrderByDataAtualizacaoDesc(7L))
                .thenReturn(List.of(maisRecente, anterior));
        when(anotacaoRepository.findByUserIdOrderByDataAtualizacaoDesc(8L))
                .thenReturn(List.of());

        List<Anotacao> resultado = anotacaoService.listarTodasDoUsuario(7L);
        List<Anotacao> vazio = anotacaoService.listarTodasDoUsuario(8L);

        assertEquals(List.of(maisRecente, anterior), resultado);
        assertTrue(vazio.isEmpty());
        verify(anotacaoRepository).findByUserIdOrderByDataAtualizacaoDesc(7L);
        verify(anotacaoRepository).findByUserIdOrderByDataAtualizacaoDesc(8L);
    }

    @Test
    void updatesOwnNoteTitleAndFormattedContent() {
        User usuario = new User();
        usuario.setId(7L);
        Anotacao existente = new Anotacao();
        existente.setId(4L);
        existente.setUser(usuario);
        existente.setTitulo("Rascunho");
        existente.setConteudo("<p>Conteúdo antigo</p>");
        Anotacao atualizacao = new Anotacao();
        atualizacao.setTitulo("Resumo de Java");
        atualizacao.setConteudo("<h2>Classes</h2><ul><li>Objetos</li></ul>");
        when(anotacaoRepository.findById(4L)).thenReturn(Optional.of(existente));
        when(anotacaoRepository.save(existente)).thenReturn(existente);

        Anotacao atualizada = anotacaoService.atualizar(4L, atualizacao, 7L);

        assertSame(usuario, atualizada.getUser());
        assertEquals("Resumo de Java", atualizada.getTitulo());
        assertEquals("<h2>Classes</h2><ul><li>Objetos</li></ul>", atualizada.getConteudo());
        verify(anotacaoRepository).save(existente);
    }

    @Test
    void rejectsUpdatingAnotherUsersNoteOrMissingNote() {
        User outroUsuario = new User();
        outroUsuario.setId(8L);
        Anotacao alheia = new Anotacao();
        alheia.setId(4L);
        alheia.setUser(outroUsuario);
        when(anotacaoRepository.findById(4L)).thenReturn(Optional.of(alheia));
        when(anotacaoRepository.findById(404L)).thenReturn(Optional.empty());

        assertThrows(AccessDeniedException.class,
                () -> anotacaoService.atualizar(4L, new Anotacao(), 7L));
        RuntimeException missing = assertThrows(RuntimeException.class,
                () -> anotacaoService.atualizar(404L, new Anotacao(), 7L));

        assertEquals("Anotação não encontrada", missing.getMessage());
        verify(anotacaoRepository, never()).save(alheia);
    }

    @Test
    void togglesPinnedStateOnEachCall() {
        User usuario = new User();
        usuario.setId(7L);
        Anotacao anotacao = new Anotacao();
        anotacao.setId(4L);
        anotacao.setUser(usuario);
        when(anotacaoRepository.findById(4L)).thenReturn(Optional.of(anotacao));
        when(anotacaoRepository.save(anotacao)).thenReturn(anotacao);

        assertTrue(anotacaoService.toggleFixar(4L, 7L).isFixada());
        assertFalse(anotacaoService.toggleFixar(4L, 7L).isFixada());
        verify(anotacaoRepository, org.mockito.Mockito.times(2)).save(anotacao);
    }

    @Test
    void rejectsPinningAnotherUsersOrMissingNote() {
        User outroUsuario = new User();
        outroUsuario.setId(8L);
        Anotacao alheia = new Anotacao();
        alheia.setId(4L);
        alheia.setUser(outroUsuario);
        when(anotacaoRepository.findById(4L)).thenReturn(Optional.of(alheia));
        when(anotacaoRepository.findById(404L)).thenReturn(Optional.empty());

        assertThrows(AccessDeniedException.class,
                () -> anotacaoService.toggleFixar(4L, 7L));
        RuntimeException missing = assertThrows(RuntimeException.class,
                () -> anotacaoService.toggleFixar(404L, 7L));

        assertEquals("Anotação não encontrada", missing.getMessage());
        verify(anotacaoRepository, never()).save(alheia);
    }

    @Test
    void deletesOwnNoteAndRejectsAnotherUsersOrMissingNote() {
        User usuario = new User();
        usuario.setId(7L);
        Anotacao propria = new Anotacao();
        propria.setId(4L);
        propria.setUser(usuario);
        when(anotacaoRepository.findById(4L)).thenReturn(Optional.of(propria));

        anotacaoService.excluir(4L, 7L);

        verify(anotacaoRepository).delete(propria);

        User outroUsuario = new User();
        outroUsuario.setId(8L);
        Anotacao alheia = new Anotacao();
        alheia.setId(5L);
        alheia.setUser(outroUsuario);
        when(anotacaoRepository.findById(5L)).thenReturn(Optional.of(alheia));
        when(anotacaoRepository.findById(404L)).thenReturn(Optional.empty());

        assertThrows(AccessDeniedException.class, () -> anotacaoService.excluir(5L, 7L));
        RuntimeException missing = assertThrows(RuntimeException.class,
                () -> anotacaoService.excluir(404L, 7L));

        assertEquals("Anotação não encontrada", missing.getMessage());
        verify(anotacaoRepository, never()).delete(alheia);
    }
}
