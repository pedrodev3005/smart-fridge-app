import cv2
from pathlib import Path

from teste_imagens import processar_imagens


# ==========================================
# CONFIGURAÇÕES
# ==========================================

# Índice da webcam
# 0 = câmera padrão
# 1 = geralmente uma webcam USB externa
INDICE_CAMERA = 0

# Diretório das imagens capturadas
PASTA_CAPTURAS = Path(__file__).resolve().parent / "images" / "capturas"

# Caminhos das imagens
CAMINHO_ANTES = PASTA_CAPTURAS / "antes.png"
CAMINHO_DEPOIS = PASTA_CAPTURAS / "depois.png"

# Cria a pasta, caso não exista
PASTA_CAPTURAS.mkdir(parents=True, exist_ok=True)


# ==========================================
# EXIBIR INSTRUÇÕES
# ==========================================

def mostrar_instrucoes():
    print("\n========================================")
    print("        SMART FRIDGE - WEBCAM")
    print("========================================")

    print("\nCONTROLES:")
    print("E - Capturar imagem")
    print("R - Reiniciar capturas")
    print("Q - Encerrar programa")

    print("\nETAPAS:")
    print("1. Pressione E para capturar ANTES.")
    print("2. Movimente os produtos.")
    print("3. Pressione E para capturar DEPOIS.")
    print("4. Aguarde o reconhecimento.")

    print("\n========================================\n")


# ==========================================
# EXIBIR IMAGENS ANTES E DEPOIS
# ==========================================

def mostrar_comparacao():

    imagem_antes = cv2.imread(str(CAMINHO_ANTES))
    imagem_depois = cv2.imread(str(CAMINHO_DEPOIS))

    if imagem_antes is None or imagem_depois is None:
        print("Erro ao carregar as imagens capturadas.")
        return

    # Mantém as imagens com a mesma altura
    altura = 400

    def redimensionar(imagem):
        h, w = imagem.shape[:2]

        nova_largura = int(w * altura / h)

        return cv2.resize(
            imagem,
            (nova_largura, altura)
        )

    imagem_antes = redimensionar(imagem_antes)
    imagem_depois = redimensionar(imagem_depois)

    # Adiciona identificação nas imagens
    cv2.putText(
        imagem_antes,
        "ANTES",
        (20, 40),
        cv2.FONT_HERSHEY_SIMPLEX,
        1,
        (0, 255, 0),
        2
    )

    cv2.putText(
        imagem_depois,
        "DEPOIS",
        (20, 40),
        cv2.FONT_HERSHEY_SIMPLEX,
        1,
        (0, 255, 0),
        2
    )

    # Une as imagens horizontalmente
    import numpy as np

    comparacao = np.hstack(
        (imagem_antes, imagem_depois)
    )

    cv2.imshow(
        "Smart Fridge - ANTES x DEPOIS",
        comparacao
    )

    cv2.waitKey(1)


# ==========================================
# PROCESSAR IMAGENS
# ==========================================

def executar_reconhecimento():

    print("\n========================================")
    print("INICIANDO RECONHECIMENTO")
    print("========================================")

    try:

        eventos = processar_imagens(
            caminho_antes=str(CAMINHO_ANTES),
            caminho_depois=str(CAMINHO_DEPOIS),
            exibir_janelas=False
        )

        print("\n========================================")
        print("RESULTADO DO RECONHECIMENTO")
        print("========================================")

        if not eventos:
            print("Nenhuma movimentação identificada.")

        else:
            for numero, evento in enumerate(eventos, start=1):
                print(f"\nEvento {numero}:")
                print(evento)

        print("\nReconhecimento finalizado!")

    except Exception as erro:
        print(f"\nErro durante o reconhecimento: {erro}")


# ==========================================
# CAPTURA DA WEBCAM
# ==========================================

def iniciar_captura():

    mostrar_instrucoes()

    print("Iniciando webcam...")

    camera = cv2.VideoCapture(
    INDICE_CAMERA,
    cv2.CAP_AVFOUNDATION
    )

    if not camera.isOpened():
        print("\nErro: não foi possível acessar a webcam.")
        print("Verifique a conexão e o índice da câmera.")
        camera.release()
        camera.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
        camera.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)
        return

    print("Webcam iniciada com sucesso!")

    # Estado da captura
    etapa = 0

    try:

        while True:

            sucesso, frame = camera.read()

            if not sucesso:
                print("Erro ao capturar imagem da webcam.")
                break

            # Cria uma cópia para exibição
            visualizacao = frame.copy()

            # Define a mensagem de acordo com a etapa
            if etapa == 0:
                mensagem = "Pressione E - Capturar ANTES"

            elif etapa == 1:
                mensagem = "Pressione E - Capturar DEPOIS"

            else:
                mensagem = "Pressione R - Nova captura"

            # Mostra a instrução na imagem
            cv2.putText(
                visualizacao,
                mensagem,
                (20, 40),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.7,
                (0, 255, 0),
                2
            )

            cv2.imshow(
                "Smart Fridge - Webcam",
                visualizacao
            )

            tecla = cv2.waitKey(1) & 0xFF

            # ==================================
            # ENCERRAR
            # ==================================

            if tecla == ord("q"):

                print("\nEncerrando captura...")
                break

            # ==================================
            # REINICIAR
            # ==================================

            elif tecla == ord("r"):

                etapa = 0

                print("\nCapturas reiniciadas!")
                print("Pressione E para capturar ANTES.")

                cv2.destroyWindow(
                    "Smart Fridge - ANTES x DEPOIS"
                ) if cv2.getWindowProperty(
                    "Smart Fridge - ANTES x DEPOIS",
                    cv2.WND_PROP_VISIBLE
                ) >= 0 else None

            # ==================================
            # CAPTURAR
            # ==================================

            elif tecla == ord("e"):

                # Primeira captura
                if etapa == 0:

                    cv2.imwrite(
                        str(CAMINHO_ANTES),
                        frame
                    )

                    print("\nImagem ANTES capturada!")
                    print(f"Salva em: {CAMINHO_ANTES}")

                    etapa = 1

                    print("\nAgora movimente os produtos.")
                    print("Depois pressione E novamente.")

                # Segunda captura
                elif etapa == 1:

                    cv2.imwrite(
                        str(CAMINHO_DEPOIS),
                        frame
                    )

                    print("\nImagem DEPOIS capturada!")
                    print(f"Salva em: {CAMINHO_DEPOIS}")

                    etapa = 2

                    # Mostra a comparação
                    mostrar_comparacao()

                    # Executa o reconhecimento
                    executar_reconhecimento()

                    print("\nPressione R para iniciar uma nova captura.")

    finally:

        camera.release()
        cv2.destroyAllWindows()

        print("\nWebcam liberada.")
        print("Programa encerrado.")


# ==========================================
# EXECUÇÃO PRINCIPAL
# ==========================================

if __name__ == "__main__":
    iniciar_captura()