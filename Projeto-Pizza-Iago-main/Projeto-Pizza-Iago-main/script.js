// Aguarda o DOM ser totalmente carregado para executar o script
document.addEventListener('DOMContentLoaded', () => {

    // --- Seletores dos Elementos ---
    const form = document.getElementById('register-form');
    const nameInput = document.getElementById('name'); 
    const emailInput = document.getElementById('email'); 
    const addressInput = document.getElementById('address'); 
    
    const cpfInput = document.getElementById('cpf');
    const phoneInput = document.getElementById('phone');
    const passwordInput = document.getElementById('password');
    const confirmPasswordInput = document.getElementById('confirm-password');
    const messageElement = document.getElementById('form-message');

    // --- Máscaras de Input ---

    // Máscara de CPF (000.000.000-00)
    cpfInput.addEventListener('input', () => {
        let value = cpfInput.value.replace(/\D/g, ''); // Remove tudo que não é dígito
        value = value.replace(/(\d{3})(\d)/, '$1.$2');
        value = value.replace(/(\d{3})(\d)/, '$1.$2');
        value = value.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
        cpfInput.value = value.slice(0, 14); // Limita ao tamanho 14
    });

    // Máscara de Telefone ((00) 90000-0000)
    phoneInput.addEventListener('input', () => {
        let value = phoneInput.value.replace(/\D/g, '');
        value = value.replace(/^(\d{2})(\d)/, '($1) $2');
        // Trata a transição de 8 dígitos para 9 dígitos em celular (ex: 9xxxx-xxxx)
        if (value.length > 10) { 
            value = value.replace(/(\d{5})(\d)/, '$1-$2'); 
        } else {
            value = value.replace(/(\d{4})(\d)/, '$1-$2'); 
        }
        phoneInput.value = value.slice(0, 15); // Limita ao tamanho 15
    });

    // --- Validação e Submissão do Formulário (Async para API) ---
    
    form.addEventListener('submit', async (event) => { 
        event.preventDefault(); 

        showMessage('', '');

        // 1. Validação de Senha
        if (passwordInput.value !== confirmPasswordInput.value) {
            showMessage('As senhas não coincidem!', 'error');
            return; 
        }
        
        // 2. Validação de CPF
        if (!validateCPF(cpfInput.value)) {
            showMessage('CPF inválido!', 'error');
            return; 
        }

        // --- Se as validações locais passarem, envia para a API ---
        
        const formData = {
            // Os nomes das chaves (name, cpf, etc.) devem ser os mesmos que o index.js espera
            name: nameInput.value, 
            cpf: cpfInput.value, 
            email: emailInput.value, 
            phone: phoneInput.value, 
            address: addressInput.value, 
            password: passwordInput.value, 
        };

        try {
            const apiUrl = 'http://localhost:3000/api/cadastro'; 

            const response = await fetch(apiUrl, { 
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData), 
            });

            // Tenta ler a resposta JSON, mesmo em caso de erro 409/500
            const data = await response.json(); 

            // Verifica a resposta da API (Status 200-299 = OK)
            if (response.ok) { 
                // Se deu OK, mostra sucesso e APAGA o formulário
                showMessage('✅ Cadastro realizado com sucesso! Cliente registrado no servidor.', 'success');
                form.reset(); 
            } else { 
                // Se deu erro (409 ou 500), mostra a mensagem de erro do servidor
                showMessage(`❌ Falha no cadastro: ${data.message || 'Erro desconhecido.'}`, 'error');
            }
        } catch (error) {
            console.error('Erro de rede ou na API:', error);
            // Trata erro de conexão (API desligada ou bloqueio CORS)
            showMessage('🔴 Erro ao conectar com o servidor. A API está rodando?', 'error');
        }
    }); // FIM DO form.addEventListener

    // --- Funções Auxiliares ---

    // Função para exibir mensagens
    function showMessage(message, type) {
        messageElement.textContent = message;
        messageElement.className = type; // 'success' ou 'error'
    }

    // Função de Validação de CPF (algoritmo padrão)
    function validateCPF(cpf) {
        cpf = cpf.replace(/[^\d]+/g, ''); 
        if (cpf == '') return false;
        
        // Elimina CPFs inválidos conhecidos
        if (
            cpf.length != 11 ||
            cpf == '00000000000' ||
            cpf == '11111111111' ||
            cpf == '22222222222' ||
            cpf == '33333333333' ||
            cpf == '44444444444' ||
            cpf == '55555555555' ||
            cpf == '66666666666' || 
            cpf == '77777777777' ||
            cpf == '88888888888' ||
            cpf == '99999999999'
        ) {
            return false;
        }

        // Valida 1º dígito verificador
        let add = 0;
        for (let i = 0; i < 9; i++) {
            add += parseInt(cpf.charAt(i)) * (10 - i);
        }
        let rev = 11 - (add % 11);
        if (rev == 10 || rev == 11) rev = 0;
        if (rev != parseInt(cpf.charAt(9))) return false;

        // Valida 2º dígito verificador
        add = 0;
        for (let i = 0; i < 10; i++) {
            add += parseInt(cpf.charAt(i)) * (11 - i);
        }
        rev = 11 - (add % 11);
        if (rev == 10 || rev == 11) rev = 0;
        if (rev != parseInt(cpf.charAt(10))) return false;

        return true; // CPF é válido
    }
}); // FIM DO document.addEventListener