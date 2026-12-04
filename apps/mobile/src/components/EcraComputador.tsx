import { type ComponentProps } from 'react';
import { Image, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

// Os ícones recebem a cor por prop: os valores são os dos tokens azul-marca e texto-suave.
const COR_AZUL_MARCA = '#193553';
const COR_TEXTO_SUAVE = '#525F6E';

type NomeIcone = ComponentProps<typeof MaterialCommunityIcons>['name'];

interface Passo {
  texto: string;
  icone?: NomeIcone;
}

const PASSOS_IPHONE: Passo[] = [
  { texto: 'Abre o endereço no Safari.' },
  { texto: 'Toca em Partilhar (no iOS 26, primeiro em ⋯).', icone: 'export-variant' },
  { texto: 'Escolhe «Adicionar ao ecrã principal».', icone: 'plus-box-outline' },
  { texto: 'Confirma em «Adicionar».' },
];

const PASSOS_ANDROID: Passo[] = [
  { texto: 'Abre o endereço no Chrome.' },
  { texto: 'Toca no menu ⋮, no canto superior direito.', icone: 'dots-vertical' },
  { texto: 'Escolhe «Adicionar ao ecrã principal».', icone: 'cellphone-arrow-down' },
  { texto: 'Confirma em «Instalar».' },
];

/** O endereço em que a pessoa está (produção, pré-visualização ou local). */
function enderecoAtual(): string {
  return typeof window === 'undefined' ? '' : window.location.host;
}

/**
 * Ecrã mostrado a quem abre a app num computador: a app é só para telemóvel, por isso explica
 * como abri-la no telemóvel e instalá-la como PWA. Ocupa o ecrã inteiro, sem scroll.
 */
export function EcraComputador() {
  const endereco = enderecoAtual();

  return (
    <View className="flex-1 items-center justify-center overflow-hidden bg-creme px-12 py-10">
      <View className="w-full max-w-[1120px] flex-row items-center gap-16">
        <View className="flex-1">
          <Image
            source={require('../../assets/images/logo-findfix.png')}
            style={{ width: 181, height: 62 }}
            resizeMode="contain"
            accessibilityLabel="Find&Fix"
          />
          <Text className="mt-10 text-[14px] font-semibold uppercase tracking-[0.06em] text-texto-suave">
            App para telemóvel
          </Text>
          <Text
            role="heading"
            aria-level={1}
            className="mt-3 text-[48px] font-semibold leading-[1.15] tracking-[-0.02em] text-azul-marca"
          >
            A Find&amp;Fix foi feita para o telemóvel.
          </Text>
          <Text className="mt-5 text-[20px] leading-[1.5] text-texto-suave">
            Abre este endereço no telemóvel e adiciona a app ao ecrã principal. Fica com um ícone,
            abre em ecrã inteiro e não precisas de nenhuma loja de aplicações.
          </Text>
          {endereco !== '' && (
            <View className="mt-8 self-start rounded border border-linha bg-white px-6 py-4">
              <Text className="text-[14px] font-semibold uppercase tracking-[0.06em] text-texto-suave">
                Endereço
              </Text>
              <Text selectable className="mt-1 text-[24px] font-semibold text-azul-marca">
                {endereco}
              </Text>
            </View>
          )}
        </View>

        <View className="flex-1 gap-6">
          <CartaoInstrucoes icone="apple" titulo="iPhone" browser="Safari" passos={PASSOS_IPHONE} />
          <CartaoInstrucoes
            icone="android"
            titulo="Android"
            browser="Chrome"
            passos={PASSOS_ANDROID}
          />
          <Text className="text-[16px] leading-[1.5] text-texto-suave">
            Depois, abre a Find&amp;Fix a partir do ícone no ecrã principal.
          </Text>
        </View>
      </View>
    </View>
  );
}

interface CartaoInstrucoesProps {
  icone: NomeIcone;
  titulo: string;
  browser: string;
  passos: Passo[];
}

function CartaoInstrucoes({ icone, titulo, browser, passos }: CartaoInstrucoesProps) {
  return (
    <View className="rounded border border-linha bg-white p-6">
      <View className="flex-row items-center gap-2">
        <MaterialCommunityIcons name={icone} size={24} color={COR_AZUL_MARCA} aria-hidden />
        <Text role="heading" aria-level={2} className="text-[20px] font-semibold text-azul-marca">
          {titulo}
        </Text>
        <Text className="text-[16px] text-texto-suave">· {browser}</Text>
      </View>
      <View className="mt-4 gap-3">
        {passos.map(({ texto, icone: iconePasso }, indice) => (
          <View key={texto} className="flex-row items-center gap-3">
            <Text className="w-5 text-[16px] font-semibold text-azul-marca">{indice + 1}.</Text>
            <Text className="flex-1 text-[16px] leading-[1.5] text-azul-marca">{texto}</Text>
            {iconePasso && (
              <MaterialCommunityIcons
                name={iconePasso}
                size={20}
                color={COR_TEXTO_SUAVE}
                aria-hidden
              />
            )}
          </View>
        ))}
      </View>
    </View>
  );
}
