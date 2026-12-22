import { type ThemeConfig } from "antd";

export const appTheme: ThemeConfig = {
  token: {
    colorPrimary: "#8965D5",
    colorPrimaryHover: "#7450C0",
    colorPrimaryActive: "#6341AD",
    colorLink: "#8965D5",
    colorLinkHover: "#7450C0",
    colorInfo: "#8965D5",

    colorSuccess: "#43A987",
    colorWarning: "#E6A23C",
    colorError: "#E46B79",

    colorBgLayout: "#F1EDFA",
    colorBgContainer: "#FFFFFF",
    colorText: "#292638",
    colorTextSecondary: "#89869A",
    colorBorder: "#EEEAF4",

    borderRadius: 12,
    borderRadiusLG: 16,
    fontFamily: "Inter, sans-serif",
    controlHeight: 40,
  },

  components: {
    Button: {
      colorPrimary: "#8965D5",
      colorPrimaryHover: "#7450C0",
      colorPrimaryActive: "#6341AD",
      primaryShadow: "none",
      fontWeight: 600,
    },

    Card: {
      borderRadiusLG: 14,
      boxShadowTertiary: "0 3px 18px rgba(75, 54, 115, 0.05)",
    },

    Menu: {
      itemBorderRadius: 9,
      itemColor: "#F4F0FF",
      itemHoverBg: "rgba(255,255,255,0.12)",
      itemHoverColor: "#FFFFFF",
      itemSelectedBg: "#FFFFFF",
      itemSelectedColor: "#8965D5",
      activeBarBorderWidth: 0,
    },

    Input: {
      borderRadius: 9,
    },

    Select: {
      borderRadius: 9,
    },

    Table: {
      headerBg: "#F7F4FC",
      headerColor: "#6E687D",
      borderColor: "#F0EDF5",
    },

    Progress: {
      defaultColor: "#8965D5",
    },
  },
};
