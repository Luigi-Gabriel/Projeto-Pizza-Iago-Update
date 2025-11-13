// Espera o DOM (a página HTML) ser totalmente carregado
document.addEventListener('DOMContentLoaded', () => {

    // --- Parte 1: Lógica das Formas de Pagamento (Sem alteração) ---
    // (Esta parte continua igual)
    const paymentOptions = document.querySelectorAll('.payment-option');
    const paymentInfos = document.querySelectorAll('.payment-info');

    paymentOptions.forEach(option => {
        option.addEventListener('click', () => {
            paymentOptions.forEach(opt => opt.classList.remove('active'));
            option.classList.add('active');
            paymentInfos.forEach(info => info.classList.add('hidden'));
            const targetId = option.id.replace('opt', 'info');
            const targetInfo = document.getElementById(targetId);
            if (targetInfo) {
                targetInfo.classList.remove('hidden');
            }
        });
    });

    // --- Parte 2: Lógica de Cálculo (Versão 3.0 - À Prova de Falhas) ---

    // Função para formatar um número para Moeda (R$)
    // (Adicionada uma verificação de segurança para NaN)
    function formatarMoeda(valor) {
        if (isNaN(valor)) {
            valor = 0;
        }
        return valor.toLocaleString('pt-BR', { 
            style: 'currency', 
            currency: 'BRL' 
        });
    }

    // Seleciona todos os elementos que vamos usar
    const inputsQuantidade = document.querySelectorAll('.item-qtde');
    const spanSubtotalTexto = document.getElementById('subtotal-texto');
    const spanSubtotalPreco = document.getElementById('subtotal-preco');
    const spanTotalPreco = document.getElementById('total-preco');
    
    // --- ESTA É A CORREÇÃO PRINCIPAL ---
    // Tenta encontrar o elemento com a data-entrega
    const entregaElement = document.querySelector('[data-entrega]');
    
    let taxaEntrega = 0; // Define um valor padrão seguro
    
    // VERIFICA se o elemento existe ANTES de ler o valor
    if (entregaElement && entregaElement.dataset.entrega) {
        taxaEntrega = parseFloat(entregaElement.dataset.entrega);
    } else {
        // Se não encontrar, avisa no console (F12) mas não quebra o site
        console.warn('Aviso: Atributo [data-entrega="..."] não encontrado no HTML. Usando taxa R$ 0,00.');
    }
    // ------------------------------------

    // A FUNÇÃO PRINCIPAL que calcula tudo
    function atualizarTotal() {
        let subtotal = 0;
        let totalItens = 0; // Esta é a variável que você quer corrigir

        // Passa por cada input de quantidade
        inputsQuantidade.forEach(input => {
            const quantidade = parseInt(input.value);
            
            // Só processa se for um número válido e maior que 0
            if (!isNaN(quantidade) && quantidade > 0) {
                
                // Encontra o "pai" do input (o <div class="order-item">)
                const itemPai = input.closest('.order-item');
                
                // VERIFICA se o "pai" e o "data-price" existem
                if (itemPai && itemPai.dataset.price) {
                    const precoUnitario = parseFloat(itemPai.dataset.price);

                    // VERIFICA se o preço é um número válido
                    if (!isNaN(precoUnitario)) {
                        // Calcula o subtotal do PREÇO
                        subtotal += (quantidade * precoUnitario);
                        
                        // Soma a QUANTIDADE ao total de itens
                        totalItens += quantidade;
                    }
                } else {
                    // Se não encontrar o data-price, avisa no console
                    console.warn('Aviso: Um item no carrinho não tem o atributo [data-price="..."] no HTML.', input);
                }
            }
        });

        // Calcula o total final (Preço)
        const totalGeral = subtotal + taxaEntrega;

        // Atualiza o HTML com os valores corretos
        // `totalItens` agora é a soma de todas as quantidades (ex: 2 pizzas + 1 refri = 3 itens)
        spanSubtotalTexto.textContent = `Subtotal (${totalItens} itens)`;
        spanSubtotalPreco.textContent = formatarMoeda(subtotal);
        spanTotalPreco.textContent = formatarMoeda(totalGeral);
    }

    // Adiciona o "ouvinte" para disparar a função
    inputsQuantidade.forEach(input => {
        input.addEventListener('input', atualizarTotal);
    });
    
    // Chama a função uma vez no início (para mostrar R$ 0,00)
    atualizarTotal();
});