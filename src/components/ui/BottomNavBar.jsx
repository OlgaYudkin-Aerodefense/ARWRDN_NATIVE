import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const NAV_ITEMS = [
  { key: 'live',      label: 'Live',      icon: 'radio-outline',      iconActive: 'radio' },
  { key: 'history',   label: 'History',   icon: 'time-outline',       iconActive: 'time' },
  { key: 'dashboard', label: 'Dashboard', icon: 'bar-chart-outline',  iconActive: 'bar-chart' },
];

export default function BottomNavBar({ activeTab = 'live' }) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom || 12 }]}>
      {NAV_ITEMS.map((item) => {
        const isActive = activeTab === item.key;
        return (
          <View key={item.key} style={styles.tab}>
            <Ionicons
              name={isActive ? item.iconActive : item.icon}
              size={22}
              color={isActive ? '#00B4FF' : '#4A5568'}
            />
            <Text style={[styles.label, isActive && styles.labelActive]}>
              {item.label}
            </Text>
          </View>
        );
      })}

      <View style={styles.avatarWrapper}>
        <View style={styles.avatar}>
          <Ionicons name="person" size={18} color="#0D1117" />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0D1117',
    borderTopWidth: 1,
    borderTopColor: '#1E2A38',
    paddingTop: 10,
    paddingHorizontal: 8,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
  },
  label: {
    fontSize: 11,
    color: '#4A5568',
    fontWeight: '500',
  },
  labelActive: {
    color: '#00B4FF',
  },
  avatarWrapper: {
    paddingHorizontal: 12,
    paddingBottom: 2,
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#00B4FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
