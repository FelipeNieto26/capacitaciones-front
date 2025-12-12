/**
 * Dto para la solicitud de login
 */
export interface LoginRequestDto {

  /**
   * Nombre del usuario
   */
  username: string;

  /**
   * Contrasenia del usuario
   */
  password: string;
}

/**
 * Dto para la validacion del codigo OTP
 */
export interface ValidateOtpRequestDto {

  /**
   * ID de la transaccion para la cual se envio el codigo OTP
   */
  transactionId: string;

  /**
   * Codigo OTP a validar
   */
  codeOtp: string;
}

/**
 * Dto para el reestablecimiento de la contrasenia
 */
export interface PasswordResetRequestDto {

  /**
   * Jwt a usar para validar la transaccion
   */
  tokenJwt: string;

  /**
   * Contrasenia nueva
   */
  password: string;

  /**
   * Confirmacion de la contrasenia nueva
   */
  confirmPassword: string;
}
