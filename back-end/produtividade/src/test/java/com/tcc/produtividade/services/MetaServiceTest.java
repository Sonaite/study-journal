package com.tcc.produtividade.services;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import com.tcc.produtividade.models.Meta;
import com.tcc.produtividade.models.User;
import com.tcc.produtividade.repositories.MetaRepository;
import com.tcc.produtividade.repositories.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;

@ExtendWith(MockitoExtension.class)
class MetaServiceTest {

    @Mock
    private MetaRepository metaRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private MetaService metaService;

    @Test
    void createsAndListsMetasForUser() {
        User usuario = new User();
        usuario.setId(7L);
        when(userRepository.findById(7L)).thenReturn(Optional.of(usuario));
        when(metaRepository.save(org.mockito.ArgumentMatchers.any(Meta.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        Meta criada = metaService.criarMeta(
                "Estudar Java",
                2,
                10,
                "horas",
                LocalDate.of(2026, 12, 31),
                7L);

        assertEquals("Estudar Java", criada.getNome());
        assertEquals(2, criada.getJaRealizado());
        assertEquals(10, criada.getMetaTotal());
        assertEquals("horas", criada.getUnidade());
        assertEquals(LocalDate.of(2026, 12, 31), criada.getPrazoFinal());
        assertEquals(7L, criada.getUsuarioId());
        assertFalse(criada.isConcluida());
        assertNull(criada.getDataFim());

        Meta outra = new Meta();
        when(metaRepository.findByUsuarioId(7L)).thenReturn(List.of(criada, outra));
        assertEquals(2, metaService.listarMetasPorUsuario(7L).size());
        verify(metaRepository).findByUsuarioId(7L);
    }

    @Test
    void rejectsZeroOrNegativeMetaTotalOnCreation() {
        for (int metaTotal : new int[] {0, -5}) {
            IllegalArgumentException exception = assertThrows(
                    IllegalArgumentException.class,
                    () -> metaService.criarMeta(
                            "Meta inválida",
                            0,
                            metaTotal,
                            "horas",
                            null,
                            7L));

            assertEquals("O total da meta deve ser maior que zero.",
                    exception.getMessage());
        }
        verify(metaRepository, never()).save(org.mockito.ArgumentMatchers.any(Meta.class));
    }

    @Test
    void rejectsZeroOrNegativeMetaTotalOnEditing() {
        for (int metaTotal : new int[] {0, -5}) {
            Meta dados = new Meta();
            dados.setNome("Meta");
            dados.setJaRealizado(0);
            dados.setMetaTotal(metaTotal);
            dados.setUnidade("horas");

            IllegalArgumentException exception = assertThrows(
                    IllegalArgumentException.class,
                    () -> metaService.editarMeta(3L, dados, 7L));

            assertEquals("O total da meta deve ser maior que zero.",
                    exception.getMessage());
        }
        verify(metaRepository, never()).findById(org.mockito.ArgumentMatchers.anyLong());
        verify(metaRepository, never()).save(org.mockito.ArgumentMatchers.any(Meta.class));
    }

    @Test
    void rejectsGoalCreationWhenUserDoesNotExist() {
        when(userRepository.findById(99L)).thenReturn(Optional.empty());

        RuntimeException exception = assertThrows(RuntimeException.class,
                () -> metaService.criarMeta("Meta", 0, 10, "horas", null, 99L));

        assertEquals("Usuário não encontrado com o ID: 99", exception.getMessage());
        verify(metaRepository, never()).save(org.mockito.ArgumentMatchers.any(Meta.class));
    }

    @Test
    void marksGoalAsCompletedAndThenReopensIt() {
        User usuario = new User();
        usuario.setId(7L);
        Meta meta = new Meta("Estudar Java", 2, 10, "horas", null, usuario);
        meta.setId(3L);
        when(metaRepository.findById(3L)).thenReturn(Optional.of(meta));
        when(metaRepository.save(meta)).thenReturn(meta);

        Meta dadosConclusao = new Meta();
        dadosConclusao.setNome("Estudar Java");
        dadosConclusao.setJaRealizado(10);
        dadosConclusao.setMetaTotal(10);
        dadosConclusao.setUnidade("horas");
        dadosConclusao.setPrazoFinal(LocalDate.of(2026, 12, 31));

        Meta concluida = metaService.editarMeta(3L, dadosConclusao, 7L);

        assertEquals("Estudar Java", concluida.getNome());
        assertTrue(concluida.isConcluida());
        assertNotNull(concluida.getDataFim());
        LocalDate dataConclusao = concluida.getDataFim();

        Meta dadosAindaConcluidos = new Meta();
        dadosAindaConcluidos.setNome("Estudar Java");
        dadosAindaConcluidos.setJaRealizado(12);
        dadosAindaConcluidos.setMetaTotal(10);
        dadosAindaConcluidos.setUnidade("horas");

        Meta aindaConcluida = metaService.editarMeta(3L, dadosAindaConcluidos, 7L);

        assertTrue(aindaConcluida.isConcluida());
        assertEquals(dataConclusao, aindaConcluida.getDataFim());

        Meta dadosReabertos = new Meta();
        dadosReabertos.setNome("Estudar Java");
        dadosReabertos.setJaRealizado(4);
        dadosReabertos.setMetaTotal(10);
        dadosReabertos.setUnidade("horas");

        Meta reaberta = metaService.editarMeta(3L, dadosReabertos, 7L);

        assertFalse(reaberta.isConcluida());
        assertNull(reaberta.getDataFim());
        verify(metaRepository, org.mockito.Mockito.times(3)).save(meta);
    }

    @Test
    void rejectsEditingAnotherUsersGoal() {
        User usuario = new User();
        usuario.setId(8L);
        Meta meta = new Meta("Meta", 1, 5, "vezes", null, usuario);
        meta.setId(3L);
        when(metaRepository.findById(3L)).thenReturn(Optional.of(meta));

        assertThrows(AccessDeniedException.class,
                () -> metaService.editarMeta(3L, new Meta(), 7L));

        verify(metaRepository, never()).save(meta);
    }

    @Test
    void rejectsEditingMissingGoal() {
        when(metaRepository.findById(404L)).thenReturn(Optional.empty());

        RuntimeException exception = assertThrows(RuntimeException.class,
                () -> metaService.editarMeta(404L, new Meta(), 7L));

        assertEquals("Meta não encontrada!", exception.getMessage());
    }

    @Test
    void deletesOwnGoalAndRejectsAnotherUsersGoal() {
        User usuario = new User();
        usuario.setId(7L);
        Meta propria = new Meta("Meta própria", 1, 5, "vezes", null, usuario);
        propria.setId(3L);
        when(metaRepository.findById(3L)).thenReturn(Optional.of(propria));

        metaService.excluirMeta(3L, 7L);
        verify(metaRepository).delete(propria);

        User outroUsuario = new User();
        outroUsuario.setId(8L);
        Meta alheia = new Meta("Meta alheia", 1, 5, "vezes", null, outroUsuario);
        alheia.setId(4L);
        when(metaRepository.findById(4L)).thenReturn(Optional.of(alheia));

        assertThrows(AccessDeniedException.class,
                () -> metaService.excluirMeta(4L, 7L));
        verify(metaRepository, never()).delete(alheia);
    }
}
