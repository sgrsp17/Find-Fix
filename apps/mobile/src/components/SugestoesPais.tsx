import { Pressable, Text, View } from 'react-native';
import { countryNames, searchCountries } from '@findfix/shared';

interface Props {
  texto: string;
  onEscolher: (pais: string) => void;
}

/** Países que correspondem ao que se está a escrever; desaparece quando o texto já é um país da lista. */
export function SugestoesPais({ texto, onEscolher }: Props) {
  if (countryNames.includes(texto.trim())) return null;
  const sugestoes = searchCountries(texto);
  if (sugestoes.length === 0) return null;

  return (
    <View className="mt-1 rounded-xl bg-white border border-[#DCE7F0] overflow-hidden">
      {sugestoes.map((pais) => (
        <Pressable
          key={pais}
          onPress={() => onEscolher(pais)}
          accessibilityRole="button"
          className="px-3.5 py-2.5 border-b border-[#F0F2F5] active:bg-[#EDF3F8]"
        >
          <Text className="text-[14px] text-[#193553]">{pais}</Text>
        </Pressable>
      ))}
    </View>
  );
}
