export class CNPJ {
  static tamanhoCNPJSemDV = 12;

  static regexCNPJSemDV = /^([A-Z\d]){12}$/;

  static regexCNPJ = /^([A-Z\d]){12}(\d){2}$/;

  static regexCaracteresMascara = /[./-]/g;

  static regexCaracteresNaoPermitidos = /[^A-Z\d./-]/i;

  static valorBase = "0".charCodeAt(0);

  static pesosDV = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

  static cnpjZerado = "00000000000000";

  // Remove a máscara removendo pontos, barras e traços

  static removeMascaraCNPJ(cnpj) {
    return cnpj.replace(this.regexCaracteresMascara, "").toUpperCase();
  }

  // Calcula o caractere alfanumérico subtraindo o valor base '0'

  static obterValorCaractere(caractere) {
    return caractere.charCodeAt(0) - this.valorBase;
  }

  // Calcula os dois Dígitos Verificadores (DV)

  static calculaDV(cnpjSemDV) {
    let dv = "";

    // Loop para calcular o primeiro (p=1) e o segundo dígito (p=0)

    for (let p = 1; p >= 0; p--) {
      let soma = 0;

      const cnpjAtual = cnpjSemDV + dv;

      // Multiplica cada caractere pelo seu respectivo peso

      for (let i = 0; i < cnpjAtual.length; i++) {
        const valor = this.obterValorCaractere(cnpjAtual[i]);

        const peso = this.pesosDV[i + p];

        soma += valor * peso;
      }

      const resto = soma % 11;

      const digito = resto < 2 ? 0 : 11 - resto;

      dv += digito.toString();
    }

    return dv;
  }

  static isValid(cnpj) {
    if (!this.regexCaracteresNaoPermitidos.test(cnpj)) {
      let cnpjSemMascara = this.removeMascaraCNPJ(cnpj);

      if (
        this.regexCNPJ.test(cnpjSemMascara) &&
        cnpjSemMascara !== this.cnpjZerado
      ) {
        const dvInformado = cnpjSemMascara.substring(this.tamanhoCNPJSemDV);

        const dvCalculado = this.calculaDV(
          cnpjSemMascara.substring(0, this.tamanhoCNPJSemDV),
        );

        return dvInformado === dvCalculado;
      }
    }

    return false;
  }
}
