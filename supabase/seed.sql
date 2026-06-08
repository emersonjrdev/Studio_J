-- ============================================================
-- Studio J — Dados de exemplo (opcional)
-- Rode DEPOIS de criar os usuários no Supabase Auth e ajustar os IDs.
-- ============================================================

-- 1) Promova a Juliana a admin (troque o e-mail pelo real cadastrado no Auth):
--    update public.users set role = 'admin', nome = 'Juliana' where email = 'juliana@studioj.com';

-- 2) Clientes de exemplo
insert into public.clientes (nome, telefone, observacoes, data_aniversario)
values
  ('Ana Clara Souza', '85 98888-1010', 'Alérgica a amônia. Prefere acobreados.', '1995-06-08'),
  ('Beatriz Lima', '85 99777-2020', 'Cabelo sensível, fez progressiva.', '1990-03-15'),
  ('Carla Mendes', '85 98123-3030', 'Manutenção de luzes a cada 30 dias.', '1988-11-02')
on conflict do nothing;

-- 3) Estoque de uso
insert into public.estoque_uso (nome, categoria, quantidade, unidade, nivel_minimo, fornecedor)
values
  ('Pó descolorante', 'Química', 300, 'g', 500, 'Beauty Dist.'),
  ('Água oxigenada 30vol', 'Química', 1500, 'ml', 1000, 'Beauty Dist.'),
  ('Máscara de hidratação', 'Tratamento', 200, 'ml', 400, 'Cosmézzo')
on conflict do nothing;

-- 4) Estoque de loja
insert into public.estoque_loja (nome, categoria, preco_custo, preco_venda, quantidade)
values
  ('Brinco argola dourado', 'Bijuteria', 8, 25, 12),
  ('Óleo capilar reparador', 'Cosmético', 18, 45, 8),
  ('Colar prata coração', 'Bijuteria', 15, 39, 5)
on conflict do nothing;
