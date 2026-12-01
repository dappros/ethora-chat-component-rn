import React, { FC } from 'react';
import { StyleSheet, Text } from 'react-native';
import { IConfig } from '../../types/types';
import { useTheme } from '../../hooks/useTheme';
import { useT } from '../../i18n/useT';

export const showsMachineTranslationNotice = (config?: IConfig): boolean =>
  config?.translates?.showMachineTranslationNotice !== false;

export const MachineTranslationNotice: FC = () => {
  const t = useT();
  const theme = useTheme();
  return (
    <Text
      testID="machine-translation-notice"
      style={[styles.notice, { color: theme.textMuted }]}
    >
      {t('translation.machineNotice')}
    </Text>
  );
};

const styles = StyleSheet.create({
  notice: {
    marginTop: 4,
    fontSize: 12,
    lineHeight: 16,
    fontStyle: 'italic',
  },
});

export default MachineTranslationNotice;
