import * as Shader from './../shader';
import * as Circle from './Program/circle';
import * as CircleOnly from './Program/circle_only'
import * as CircleOutline from './Program/circle_outline';
import * as Colour from './Program/colour';
import * as ColourAlpha from './Program/colour_alpha';
import * as Line from './Program/line';
import * as PathCentreCircle from './Program/path_centre_circle';
import * as MultiColourPath from './Program/multi_colour_path';
import * as RectOutline from './Program/rect_outline';
import * as SolidPath from './Program/solid_path';
import * as SpriteSheet from './Program/sprite_sheet';
import * as Texture from './Program/texture';
import * as MultiColourCentreCirclePath from './Program/multi_colour_centre_circle_path';
import * as SpriteSheetColour from './Program/sprite_sheet_colour';
import * as Diamond from "./Program/diamond";
import * as Hexagon from "./Program/hexagon";
import * as Gradient from "./Program/gradient";

export function loadFragmentShaders(){
  console.log("loading fragment shaders");
  Circle.CircleFragmentShader.load();
  CircleOutline.CircleOutlineFragmentShader.load();
  //Colour.ColourFragmentShader.load(); // loaded in class
  Line.LineFragmentShader.load();
  MultiColourPath.MultiColourPathFragmentShader.load();
  PathCentreCircle.PathCentreCircleFragmentShader.load();
  RectOutline.RectOutlineFragmentShader.load();
  SolidPath.SolidPathFragmentShader.load();
  SpriteSheet.SpriteSheetFragmentShader.load();
  Texture.TextureFragmentShader.load();
  Texture.TextureColourFragmentShader.load()
  MultiColourCentreCirclePath.MultiColourCentreCirclePathFragmentShader.load();

  //loaded in class
  /*
  Diamond.DiamondFragmentShader.load();
  Hexagon.HexagonFlatFragmentShader.load();
  Hexagon.HexagonPointyFragmentShader.load();
  Hexagon.HexagonFragmentShader.load();*/

}
export const CircleMixin = Circle.CircleShaderProgramMix;
export const CircleOnlyMixin = CircleOnly.CircleOnlyShaderProgramMix;
export const CircleOutlineMixin = CircleOutline.CircleOutlineShaderProgramMix;
export const ColourMixin = Colour.ColourShaderProgramMix;
export const ColourAlphaMixin = ColourAlpha.ColourAlphaShaderProgramMix;
export const LineMixin = Line.LineShaderProgramMix;
export const MultiColourPathMixin = MultiColourPath.MultiColourPathShaderProgramMix;
export const PathCentreCircleMixin = PathCentreCircle.PathCentreCircleShaderProgramMix;
export const RectOutlineMixin = RectOutline.RectOutlineShaderProgramMix;
export const SolidPathMixin = SolidPath.SolidPathShaderProgramMix;
export const SpriteSheetMixin = SpriteSheet.SpriteSheetShaderProgramMix;
export const TextureMixin = Texture.TextureShaderProgramMix;
export const TextureColourMixin = Texture.TextureColourShaderProgramMix;
export const MultiColourCentreCirclePathMixin = MultiColourCentreCirclePath.MultiColourCentreCirclePathShaderProgramMix;
export const SpriteSheetColourMixin = SpriteSheetColour.SpriteSheetColourShaderProgramMix;
export const DiamondColourMixin = Diamond.DiamondShaderProgramMix;
export const HexagonFlatColourMixin = Hexagon.HexagonFlatShaderProgramMix;
export const HexagonPointyColourMixin = Hexagon.HexagonPointyShaderProgramMix;
export const HexagonColourMixin = Hexagon.HexagonShaderProgramMix;
export const HorizontalGradientMixin = Gradient.HorizontalGradientShaderProgramMix;
export const VerticalGradientMixin = Gradient.VerticalGradientShaderProgramMix;
export const HorizontalVerticalMixGradientMixin = Gradient.HorizontalVerticalMixGradientShaderProgramMix;
