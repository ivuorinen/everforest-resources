# Everforest light-medium theme for jq
# Generated from template - do not edit manually

# null:false:true:numbers:strings:arrays:objects:object keys
case "$(jq --version)" in
  # These fail on 24-bit colors, so they use the colors of the terminal
  jq-1.[0-7] | jq-1.[0-7][.-]*)
    JQ_COLORS="0;35:0;35:0;35:0;35:0;32:0;37:0;37:0;34" ;;
  *)
    JQ_COLORS="38;2;223;105;186:38;2;223;105;186:38;2;223;105;186:\
38;2;223;105;186:38;2;141;161;1:38;2;92;106;114:38;2;92;106;114:38;2;58;148;197" ;;
esac
export JQ_COLORS
