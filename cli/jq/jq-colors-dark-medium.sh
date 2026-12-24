# Everforest dark-medium theme for jq
# Generated from template - do not edit manually

# null:false:true:numbers:strings:arrays:objects:object keys
case "$(jq --version)" in
  # These fail on 24-bit colors, so they use the colors of the terminal
  jq-1.[0-7] | jq-1.[0-7][.-]*)
    JQ_COLORS="0;35:0;35:0;35:0;35:0;32:0;37:0;37:0;34" ;;
  *)
    JQ_COLORS="38;2;214;153;182:38;2;214;153;182:38;2;214;153;182:\
38;2;214;153;182:38;2;167;192;128:38;2;211;198;170:38;2;211;198;170:38;2;127;187;179" ;;
esac
export JQ_COLORS
