import * as WebGL from "./../globals"
import * as InterfaceElement from "./interface_element";
import * as Colour from './../colour';

import ColourUtils = Colour.ColourUtils;
import type { circle_outline } from "../Shaders/Fragment/Source/fragment_source";

type Int32 = number;
type Float = number;

export class HuePicker extends InterfaceElement.InterfaceElement{
  hue_value: Float;
  dragging: boolean;

  constructor(x: Int32, y: Int32, width: Int32, height: Int32){
    super(x, y, width, height);
    this.hue_value = 0.0;
    this.dragging = false;
  }
  onMouseMove(pt: WebGL.Geometry.Base.Point2D){
    if(this.dragging){
      this.hue_value = (pt.x - this.x)/this.width;
      if(this.hue_value < 0){
        this.hue_value = 0;
      }else if(this.hue_value > 1){
        this.hue_value = 1;
      }
    }
  }
  onMouseDown(pt: WebGL.Geometry.Base.Point2D){
    if(this.isInside(pt)){
      this.hue_value = (pt.x - this.x)/this.width;
      this.dragging = true;
    }
  }
  onMouseUp(){
    this.dragging = false;
  }
  toRGB(): WebGL.Colour.ColourRGB{
    const val = this.hue_value * 6;
    const section = Math.floor(val);
    const ratio = val - section;
    switch(section){
      case 0:
        return WebGL.Colour.ColourUtils.fromRGB(1.0, ratio, 0);
      case 1:
        return WebGL.Colour.ColourUtils.fromRGB(1.0-ratio, 1.0, 0);
      case 2:
        return WebGL.Colour.ColourUtils.fromRGB(0, 1.0, ratio);
      case 3:
        return WebGL.Colour.ColourUtils.fromRGB(0, 1.0-ratio, 1.0);
      case 4:
        return WebGL.Colour.ColourUtils.fromRGB(ratio, 0, 1.0);
      case 5:
        return WebGL.Colour.ColourUtils.fromRGB(1.0, 0, 1.0-ratio);
    }
    return WebGL.Colour.ColourUtils.fromRGB(0, 0, 0);
  }

  draw(vp: WebGL.Matrix.TransformationMatrix3x3, colour_shader: WebGL.Shader.MVPColourProgram, gradient_shader: WebGL.Shader.MVPHorizontalGradientProgram){
    const sw = this.width/6;
    gradient_shader.use();
    // red to yellow
    const ry_model = WebGL.WebGL.rectangleModel(this.x, this.y, sw, this.height);
    gradient_shader.setColourLeftFromColourRGB(ColourUtils.red());
    gradient_shader.setColourRightFromColourRGB(ColourUtils.yellow());
    gradient_shader.setMvp(vp.multiplyCopy(ry_model));
    WebGL.Shapes.Quad.drawRelative();

    // yellow to green
    const yg_model = WebGL.WebGL.rectangleModel(this.x+sw, this.y, sw, this.height);
    gradient_shader.setColourLeftFromColourRGB(ColourUtils.yellow());
    gradient_shader.setColourRightFromColourRGB(ColourUtils.green());
    gradient_shader.setMvp(vp.multiplyCopy(yg_model));
    WebGL.Shapes.Quad.drawRelative();

    // green to cyan
    const gc_model = WebGL.WebGL.rectangleModel(this.x+sw*2, this.y, sw, this.height);
    gradient_shader.setColourLeftFromColourRGB(ColourUtils.green());
    gradient_shader.setColourRightFromColourRGB(ColourUtils.cyan());
    gradient_shader.setMvp(vp.multiplyCopy(gc_model));
    WebGL.Shapes.Quad.drawRelative();

    // cyan to blue
    const cb_model = WebGL.WebGL.rectangleModel(this.x+sw*3, this.y, sw, this.height);
    gradient_shader.setColourLeftFromColourRGB(ColourUtils.cyan());
    gradient_shader.setColourRightFromColourRGB(ColourUtils.blue());
    gradient_shader.setMvp(vp.multiplyCopy(cb_model));
    WebGL.Shapes.Quad.drawRelative();
    // blue to pink

    const bp_model = WebGL.WebGL.rectangleModel(this.x+sw*4, this.y, sw, this.height);
    gradient_shader.setColourLeftFromColourRGB(ColourUtils.blue());
    gradient_shader.setColourRightFromColourRGB(ColourUtils.pink());
    gradient_shader.setMvp(vp.multiplyCopy(bp_model));
    WebGL.Shapes.Quad.drawRelative();

    // pink to red

    const pr_model = WebGL.WebGL.rectangleModel(this.x+sw*5, this.y, sw, this.height);
    gradient_shader.setColourLeftFromColourRGB(ColourUtils.pink());
    gradient_shader.setColourRightFromColourRGB(ColourUtils.red());
    gradient_shader.setMvp(vp.multiplyCopy(pr_model));
    WebGL.Shapes.Quad.drawRelative();

    //indicator
    colour_shader.use();
    const indicator_width = 4;
    const indicator_model = WebGL.WebGL.rectangleModel(this.x+(this.hue_value*this.width)-(indicator_width*0.5), this.y, indicator_width, this.height);
    colour_shader.setMvp(vp.multiplyCopy(indicator_model));
    colour_shader.setColourFromColourRGB(ColourUtils.white());
    WebGL.Shapes.Quad.drawRelative();
  }
}

export class SaturationLuminosityRect extends InterfaceElement.InterfaceElement{
  main_colour: WebGL.Colour.ColourRGB;
  dragging: boolean;
  chosen_point_ratio: WebGL.Geometry.Base.Point2D;
  true_chosen_point: WebGL.Geometry.Base.Point2D;
  sl_colour: WebGL.Colour.ColourRGB; //resultant colour;
  colour_circle_radius: Float;
  constructor(x: Int32, y: Int32, width: Int32, height: Int32){
    super(x, y, width, height);
    this.main_colour = WebGL.Colour.ColourUtils.red();
    this.dragging = false;
    this.sl_colour = this.main_colour;
    this.chosen_point_ratio = new WebGL.Geometry.Base.Point2D(0, 0);
    this.true_chosen_point = new WebGL.Geometry.Base.Point2D(this.x, this.y);
    this.colour_circle_radius = 8;
  }
  setHue(hue: WebGL.Colour.ColourRGB){
    this.main_colour = hue;
  }
  onMouseMove(pt: WebGL.Geometry.Base.Point2D){
    if(this.dragging){
      this.chosen_point_ratio = this.getChosenPoint(pt);
      this.true_chosen_point = pt;
      if(pt.x < this.x){
        this.chosen_point_ratio.x = 0;
      }
      else if(pt.x > this.x+this.width){
        this.chosen_point_ratio.x = 1;
      }
      if(pt.y < this.y){
        this.chosen_point_ratio.y = 0;
      }else if(pt.y > this.y+this.height){
        this.chosen_point_ratio.y = 1;
      }
      this.sl_colour = this.getColour(this.chosen_point_ratio.x, this.chosen_point_ratio.y);
    }
  }
  updateColour(){
    this.sl_colour = this.getColour(this.chosen_point_ratio.x, this.chosen_point_ratio.y);
  }

  getColour(rx: Float, ry: Float): Colour.ColourRGB{
    const lr_colour = WebGL.Colour.ColourUtils.mix(WebGL.Colour.ColourUtils.white(), this.main_colour, rx);
    const colour = WebGL.Colour.ColourUtils.mix(lr_colour, WebGL.Colour.ColourUtils.black(), ry);
    return colour;
  }

  getChosenPoint(pt: WebGL.Geometry.Base.Point2D): WebGL.Geometry.Base.Point2D{
    const rx = (pt.x - this.x)/this.width;
    const ry = (pt.y-this.y)/this.height;
    return new WebGL.Geometry.Base.Point2D(rx, ry);
  }

  chosenPointToGlobalPoint(pt: WebGL.Geometry.Base.Point2D){
    return new WebGL.Geometry.Base.Point2D(this.x+pt.x*this.width, this.y+pt.y*this.height);
  }

  onMouseDown(pt: WebGL.Geometry.Base.Point2D){

    if(this.isInside(pt)){
      this.dragging = true;
      this.chosen_point_ratio = this.getChosenPoint(pt);
      this.true_chosen_point = pt;
      this.sl_colour = this.getColour(this.chosen_point_ratio.x, this.chosen_point_ratio.y);
    }

  }
  onMouseUp(){
    this.dragging = false;
  }

  draw(vp: WebGL.Matrix.TransformationMatrix3x3, 
    gradient_shader: WebGL.Shader.MVPHorizontalVerticalMixGradientProgram,
    circle_outline_shader: WebGL.Shader.MVPOutlineCircleProgram
  ){
    gradient_shader.use();
    gradient_shader.setColourLeftFromColourRGB(WebGL.Colour.ColourUtils.white());
    gradient_shader.setColourRightFromColourRGB(this.main_colour);
    gradient_shader.setColourYFromColourRGB(WebGL.Colour.ColourUtils.black());
    const rect = WebGL.WebGL.rectangleModel(this.x, this.y, this.width, this.height);
    gradient_shader.setMvp(vp.multiplyCopy(rect));

    WebGL.Shapes.Quad.drawRelative();

    const gp = this.chosenPointToGlobalPoint(this.chosen_point_ratio);

    circle_outline_shader.use();
    const c_rect = WebGL.WebGL.rectangleModel(gp.x, gp.y, this.colour_circle_radius, this.colour_circle_radius);
    circle_outline_shader.setRadius(0.5);
    circle_outline_shader.setOutlineRadius(0.2);
    const colour = WebGL.Colour.ColourUtils.closerToWhite(this.sl_colour) ? WebGL.Colour.ColourUtils.black() : WebGL.Colour.ColourUtils.white();
    circle_outline_shader.setOutlineColourFromColourRGB(colour, 1.0);
    circle_outline_shader.setMvp(vp.multiplyCopy(c_rect));
    WebGL.WebGL.enableBlend();
    WebGL.Shapes.CenterQuad.drawRelative();
    WebGL.WebGL.disableBlend();
  }
}

export class ColourPicker extends InterfaceElement.InterfaceElement{
  sl_rect: SaturationLuminosityRect;
  hue_picker: HuePicker;
  constructor(x: Int32, y: Int32, width: Int32, hue_height: Int32, sat_lum_height: Int32){
    super(x, y, width, hue_height+sat_lum_height);
    this.hue_picker = new HuePicker(x, y, width, hue_height);
    this.sl_rect = new SaturationLuminosityRect(x, y+hue_height, width, sat_lum_height);
  }

  getColour(){
    return this.sl_rect.sl_colour;
  }

  onMouseMove(pt: WebGL.Geometry.Base.Point2D){
    this.hue_picker.onMouseMove(pt);
    this.sl_rect.main_colour = this.hue_picker.toRGB();
    this.sl_rect.onMouseMove(pt);
    this.sl_rect.updateColour();
  }
  onMouseDown(pt: WebGL.Geometry.Base.Point2D){
    this.hue_picker.onMouseDown(pt);
    this.sl_rect.main_colour = this.hue_picker.toRGB();
    this.sl_rect.onMouseDown(pt);
    this.sl_rect.updateColour();
  }
  onMouseUp(){
    this.hue_picker.onMouseUp();
    this.sl_rect.onMouseUp();
  }

  draw(vp: WebGL.Matrix.TransformationMatrix3x3, 
    colour_shader: WebGL.Shader.MVPColourProgram, 
    h_gradient_shader: WebGL.Shader.MVPHorizontalGradientProgram,
    hv_gradient_shader: WebGL.Shader.MVPHorizontalVerticalMixGradientProgram,
    circle_outline_shader: WebGL.Shader.MVPOutlineCircleProgram
  ){
    this.hue_picker.draw(vp, colour_shader, h_gradient_shader);
    this.sl_rect.draw(vp, hv_gradient_shader, circle_outline_shader);
  }
}