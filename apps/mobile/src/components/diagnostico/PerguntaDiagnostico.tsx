import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { DiagnosisQuestion } from '@findfix/shared';

interface PerguntaDiagnosticoProps {
  pergunta: DiagnosisQuestion;
  /** Ids das opções escolhidas. */
  valor: string[];
  onChange: (valor: string[]) => void;
  /** Pergunta já enviada: mostra as respostas mas não as deixa mudar. */
  desativada?: boolean;
}

/** Uma pergunta com opções de escolha única ou múltipla (como no mockup). */
export function PerguntaDiagnostico({
  pergunta,
  valor,
  onChange,
  desativada = false,
}: PerguntaDiagnosticoProps) {
  const unica = pergunta.tipo === 'unica';

  const alternar = (id: string) => {
    if (desativada) return;
    if (unica) {
      onChange([id]);
    } else if (valor.includes(id)) {
      onChange(valor.filter((v) => v !== id));
    } else {
      // "Nenhum destes" exclui as outras opções e vice-versa.
      onChange(id === 'nenhum' ? ['nenhum'] : [...valor.filter((v) => v !== 'nenhum'), id]);
    }
  };

  return (
    <View className="mb-5">
      <View className="flex-row justify-between items-end mb-2">
        <Text className="flex-1 text-[15px] font-bold text-[#193553]">{pergunta.titulo}</Text>
        {!unica ? (
          <Text className="text-[11px] text-[#4A6280] ml-2">Seleciona o que observaste</Text>
        ) : null}
      </View>

      <View className="gap-2">
        {pergunta.opcoes.map((opcao) => {
          const escolhida = valor.includes(opcao.id);
          return (
            <Pressable
              key={opcao.id}
              onPress={() => alternar(opcao.id)}
              accessibilityRole={unica ? 'radio' : 'checkbox'}
              accessibilityState={{ checked: escolhida, disabled: desativada }}
              className={`flex-row items-center rounded-[10px] border px-3.5 py-3 ${
                escolhida ? 'bg-[#FFEFE3] border-[#FF8E4D]' : 'bg-[#EEF1F3] border-transparent'
              }`}
            >
              <Ionicons
                name={
                  escolhida
                    ? unica
                      ? 'radio-button-on'
                      : 'checkmark-circle-outline'
                    : unica
                      ? 'radio-button-off'
                      : 'ellipse-outline'
                }
                size={20}
                color="#193553"
              />
              <Text
                className={`ml-2.5 flex-1 text-[14px] text-[#193553] ${escolhida ? 'font-bold' : ''}`}
              >
                {opcao.rotulo}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
