export interface CuerpoClave { actual: string; nueva: string; repite: string }

export function revisarClaves({ actual, nueva, repite }: CuerpoClave) {
  if (nueva.length < 8) throw new Error('La contraseña nueva necesita al menos 8 caracteres.')
  if (nueva !== repite) throw new Error('Las contraseñas nuevas no son iguales.')
  if (nueva === actual) throw new Error('La contraseña nueva tiene que ser distinta.')
}
export function revisarActual(fallo: string) {
  if (fallo === 'invalid_credentials') throw new Error('La contraseña actual no es correcta.')
  if (fallo) throw new Error('No se pudo comprobar tu contraseña. Inténtalo otra vez.')
}
