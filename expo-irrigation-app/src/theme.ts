// theme.ts
import { DefaultTheme } from 'react-native-paper';
import { StyleProp, ViewStyle, TextStyle } from 'react-native';

export const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#009245', // Clanderyy green (from user's memory)
    primaryLight: '#4CAF50', // Vibrant green
    primaryDark: '#006B33', // Darker Clanderyy green
    secondary: '#2196F3', // Blue for water-related elements
    accent: '#8BC34A', // Light green accent
    background: '#F5F7FA', // Light grey background
    surface: '#FFFFFF', // White cards/surfaces
    text: '#263238', // Dark grey text
    textSecondary: '#607D8B', // Medium grey secondary text
    success: '#009245', // Clanderyy green for success
    warning: '#FFC107',
    error: '#F44336',
    divider: '#E0E0E0',
    gradientStart: '#009245', // Clanderyy green
    gradientEnd: '#006B33', // Darker Clanderyy green
    chartLine: '#009245', // Clanderyy green
    chartFill: 'rgba(0, 146, 69, 0.1)', // Clanderyy green with transparency
    predictionHigh: '#009245', // Clanderyy green
    predictionMedium: '#FFC107',
    predictionLow: '#F44336',
    clanderyy: '#009245', // Brand color
  },
  spacing: {
    xsmall: 4,
    small: 8,
    medium: 16,
    large: 24,
    xlarge: 32,
  },
  typography: {
    h1: {
      fontSize: 28,
      fontWeight: 'bold',
      color: '#263238',
    } as TextStyle,
    h2: {
      fontSize: 22,
      fontWeight: '600',
      color: '#263238',
    } as TextStyle,
    h3: {
      fontSize: 18,
      fontWeight: '600',
      color: '#263238',
    } as TextStyle,
    body: {
      fontSize: 16,
      color: '#263238',
    } as TextStyle,
    caption: {
      fontSize: 12,
      color: '#607D8B',
    } as TextStyle,
  },
  card: {
    elevation: 2,
    borderRadius: 12,
    marginVertical: 8,
    padding: 16,
  } as StyleProp<ViewStyle>,
  shadow: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  } as StyleProp<ViewStyle>,
};