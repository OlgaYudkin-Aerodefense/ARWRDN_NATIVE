import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const NAV_ITEMS = [
  { key: 'live',      label: 'Live',      icon: 'locate-outline',     iconActive: 'locate' },
  { key: 'history',   label: 'History',   icon: 'time-outline',       iconActive: 'time' },
  { key: 'dashboard', label: 'Dashboard', icon: 'reader-outline', iconActive: 'reader' },
];

export default function BottomNavBar({ activeTab = 'live' }) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom || 12 }]}>
      {NAV_ITEMS.map((item) => {
        const isActive = activeTab === item.key;
        return (
          <View key={item.key} style={[styles.tab, isActive && styles.tabActive]}>
            <Ionicons
              name={isActive ? item.iconActive : item.icon}
              size={22}
              color={isActive ? '#ffffff' : '#000000'}
            />
            <Text style={[styles.label, isActive && styles.labelActive]}>
              {item.label}
            </Text>
          </View>
        );
      })}

      <View style={styles.avatarWrapper}>
        <View style={styles.avatar}>
          <Ionicons name="person" size={18} color="#ffffff" />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e5e5e5',
    paddingTop: 10,
    paddingHorizontal: 8,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  tabActive: {
    backgroundColor: '#000000',
  },
  label: {
    fontSize: 11,
    color: '#000000',
    fontWeight: '500',
  },
  labelActive: {
    color: '#ffffff',
  },
  avatarWrapper: {
    paddingHorizontal: 12,
    paddingBottom: 2,
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#1B3A8A',
    borderWidth: 2,
    borderColor: '#1B3A8A',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
