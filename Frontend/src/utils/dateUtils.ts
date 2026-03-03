import { format, formatDistanceToNow as fdn } from 'date-fns';
import { th, enUS } from 'date-fns/locale';
import { useConfigStore } from '../store/configStore';

export const useFormattedDate = () => {
    const { language } = useConfigStore();
    const currentLocale = language === 'th' ? th : enUS;

    const formatDistanceToNow = (date: Date | number) => {
        return fdn(date, {
            addSuffix: true,
            locale: currentLocale
        });
    };

    const formatDate = (date: Date | number, formatStr: string) => {
        return format(date, formatStr, {
            locale: currentLocale
        });
    };

    return { formatDistanceToNow, formatDate, currentLocale };
};
